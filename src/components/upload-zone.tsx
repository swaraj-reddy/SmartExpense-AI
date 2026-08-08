'use client';

import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Image as ImageIcon, CheckCircle2, AlertCircle, Plus, Trash2, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/constants';
import { guestStore } from '@/lib/guest-store';

interface UploadZoneProps {
  onFileSelect?: (file: File) => void;
}

export function UploadZone({ onFileSelect }: UploadZoneProps) {
  const supabase = createClient();
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // New states for review flow
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [successReceiptId, setSuccessReceiptId] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      setError(null);
      const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setError('Invalid image format. Only JPEG, PNG, and WebP are allowed.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError('File is too large. Maximum size is 5MB.');
        return;
      }
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      onFileSelect?.(file);
    },
    [onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => setIsDragging(false), []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const resetAll = useCallback(() => {
    setSelectedFile(null);
    setPreview(null);
    setIsScanning(false);
    setUploadProgress(null);
    setError(null);
    setAnalysisData(null);
    setUploadedFileName(null);
    setUploadedUrl(null);
    setIsSaving(false);
    setSuccessReceiptId(null);
  }, []);

  const startScan = async () => {
    if (!selectedFile) return;

    setIsScanning(true);
    setError(null);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev === null) return 0;
        if (prev >= 40) return 40;
        return prev + 5;
      });
    }, 200);

    try {
      const isGuest = guestStore.isGuestMode();

      if (isGuest) {
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(selectedFile);
          reader.onload = () => {
            const resStr = reader.result as string;
            const parts = resStr.split(',');
            if (parts.length > 1) {
              resolve(parts[1]);
            } else {
              reject(new Error('Failed to convert image to base64'));
            }
          };
          reader.onerror = () => reject(new Error('Failed to read image file'));
        });

        setUploadedUrl(preview || 'local-preview');
        setUploadProgress(50); // Upload done, start Gemini

        const res = await fetch('/api/analyze-receipt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            base64Image: base64Data,
            mimeType: selectedFile.type,
          }),
        });

        const data = await res.json();
        
        if (!res.ok) {
          throw new Error(data.error || 'Analysis failed');
        }

        const extracted = data.extracted || {};
        
        // Setup initial review data
        setAnalysisData({
          merchant: extracted.merchant || selectedFile.name.replace(/\.[^/.]+$/, ""),
          receipt_date: extracted.receipt_date || new Date().toISOString().split('T')[0],
          total_amount: extracted.total_amount || 0,
          tax_amount: extracted.tax_amount || 0,
          currency: 'INR', // Force INR
          category: extracted.category || 'other',
          payment_method: extracted.payment_method || 'Unknown',
          ai_summary: extracted.ai_summary || 'Receipt uploaded.',
          items: extracted.items || []
        });

        setUploadProgress(100);
        setTimeout(() => {
          setIsScanning(false);
        }, 500);

        return;
      }

      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error('User session not found. Please log in.');

      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      setUploadedFileName(fileName);

      const { error: uploadErr } = await supabase.storage
        .from('receipts')
        .upload(fileName, selectedFile, { cacheControl: '3600', upsert: false });

      if (uploadErr) throw new Error(uploadErr.message || 'Upload failed');

      const { data: { publicUrl } } = supabase.storage.from('receipts').getPublicUrl(fileName);
      setUploadedUrl(publicUrl);
      setUploadProgress(50); // Upload done, start Gemini

      const res = await fetch('/api/analyze-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: publicUrl }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed');
      }

      const extracted = data.extracted || {};
      
      // Setup initial review data
      setAnalysisData({
        merchant: extracted.merchant || selectedFile.name.replace(/\.[^/.]+$/, ""),
        receipt_date: extracted.receipt_date || new Date().toISOString().split('T')[0],
        total_amount: extracted.total_amount || 0,
        tax_amount: extracted.tax_amount || 0,
        currency: 'INR', // Force INR
        category: extracted.category || 'other',
        payment_method: extracted.payment_method || 'Unknown',
        ai_summary: extracted.ai_summary || 'Receipt uploaded.',
        items: extracted.items || []
      });

      setUploadProgress(100);
      setTimeout(() => {
        setIsScanning(false);
      }, 500);

    } catch (err: any) {
      clearInterval(interval);
      setError(err.message || 'An error occurred during analysis.');
      setIsScanning(false);
      setUploadProgress(null);
    } finally {
      clearInterval(interval);
    }
  };

  const handleDiscard = async () => {
    if (guestStore.isGuestMode()) {
      resetAll();
      return;
    }
    if (uploadedFileName) {
      try {
        const { error: delErr } = await supabase.storage.from('receipts').remove([uploadedFileName]);
        if (delErr) {
          setError(delErr.message || 'Failed to delete temporary image');
          return;
        }
      } catch (err: any) {
        setError(err.message || 'Failed to delete temporary image');
        return;
      }
    }
    resetAll();
  };

  const handleAddReceipt = async () => {
    if (!analysisData || !uploadedUrl) return;
    setIsSaving(true);
    setError(null);

    try {
      if (guestStore.isGuestMode()) {
        const receiptId = `guest-rec-${Date.now()}-${Math.random().toString(36).substring(7)}`;

        const localReceiptItems = (analysisData.items || []).map((item: any, idx: number) => ({
          name: item.item_name || `Item ${idx + 1}`,
          quantity: Number(item.quantity) || 1,
          price: Number(item.total_price || (item.unit_price * item.quantity) || 0),
        }));

        const newReceipt = {
          id: receiptId,
          merchant: analysisData.merchant,
          amount: Number(analysisData.total_amount) || 0,
          date: analysisData.receipt_date,
          category: analysisData.category,
          paymentMethod: analysisData.payment_method,
          status: 'processed',
          items: localReceiptItems,
        };

        guestStore.saveGuestReceipt(newReceipt);
        setSuccessReceiptId(receiptId);
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Insert receipt
      const { data: receiptData, error: receiptErr } = await supabase
        .from('receipts')
        .insert({
          user_id: user.id,
          image_url: uploadedUrl,
          merchant: analysisData.merchant,
          receipt_date: analysisData.receipt_date,
          total_amount: analysisData.total_amount,
          tax_amount: analysisData.tax_amount,
          currency: 'INR',
          category: analysisData.category,
          payment_method: analysisData.payment_method,
          ai_summary: analysisData.ai_summary,
          status: 'processed'
        })
        .select('id')
        .single();

      if (receiptErr || !receiptData) throw new Error(receiptErr?.message || 'Failed to save receipt');

      // Insert items
      if (analysisData.items && analysisData.items.length > 0) {
        const itemsToInsert = analysisData.items.map((item: any, idx: number) => ({
          receipt_id: receiptData.id,
          item_name: item.item_name || `Item ${idx + 1}`,
          quantity: Number(item.quantity) || 1,
          unit_price: Number(item.unit_price) || 0,
          total_price: Number(item.total_price) || 0,
        }));
        
        const { error: itemsErr } = await supabase.from('receipt_items').insert(itemsToInsert);
        if (itemsErr) throw new Error(itemsErr.message || 'Failed to save receipt items');
      }

      setSuccessReceiptId(receiptData.id);
    } catch (err: any) {
      setError(err.message || 'Failed to save receipt');
    } finally {
      setIsSaving(false);
    }
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    setAnalysisData((prev: any) => {
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };
      return { ...prev, items: newItems };
    });
  };

  const removeItem = (index: number) => {
    setAnalysisData((prev: any) => {
      const newItems = prev.items.filter((_: any, i: number) => i !== index);
      return { ...prev, items: newItems };
    });
  };

  const addItem = () => {
    setAnalysisData((prev: any) => {
      const newItems = [...(prev.items || []), { item_name: `Item ${(prev.items?.length || 0) + 1}`, quantity: 1, unit_price: 0, total_price: 0 }];
      return { ...prev, items: newItems };
    });
  };

  if (successReceiptId) {
    return (
      <div className="w-full card-base p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 mb-6">
          <CheckCircle2 className="h-8 w-8 text-emerald-400" />
        </div>
        <h2 className="text-xl font-bold text-[var(--text-primary)] mb-2">Receipt Added</h2>
        <p className="text-[var(--text-secondary)] text-sm mb-8">Your receipt has been successfully analyzed and saved.</p>
        
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={resetAll}
            className="px-6 py-2.5 rounded-xl border border-white/[0.06] text-sm font-semibold text-[var(--text-primary)] hover:bg-white/[0.04] transition-colors"
          >
            Done
          </button>
          <Link
            href={`/receipts/${successReceiptId}`}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold transition-colors flex items-center gap-2"
          >
            View Receipt <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (analysisData) {
    return (
      <div className="w-full card-base p-6 text-left">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/[0.06]">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Review Receipt</h2>
          <div className="flex gap-2">
            <button
              onClick={handleDiscard}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 transition-colors disabled:opacity-50"
            >
              Discard
            </button>
            <button
              onClick={handleAddReceipt}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isSaving && <div className="h-3 w-3 rounded-full border-2 border-white border-t-transparent animate-spin" />}
              Add Receipt
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-black/30 mb-4 border border-white/[0.06]">
              {preview && <img src={preview} alt="Receipt preview" className="h-full w-full object-contain" />}
            </div>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-emerald-400 border-b border-white/[0.06] pb-2">Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1">Merchant</label>
                <input
                  type="text"
                  value={analysisData.merchant}
                  onChange={e => setAnalysisData({...analysisData, merchant: e.target.value})}
                  className="w-full bg-[#09090b] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1">Date</label>
                <input
                  type="date"
                  value={analysisData.receipt_date}
                  onChange={e => setAnalysisData({...analysisData, receipt_date: e.target.value})}
                  className="w-full bg-[#09090b] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1">Total (₹)</label>
                <input
                  type="number"
                  value={analysisData.total_amount}
                  onChange={e => setAnalysisData({...analysisData, total_amount: Number(e.target.value)})}
                  className="w-full bg-[#09090b] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1">Tax (₹)</label>
                <input
                  type="number"
                  value={analysisData.tax_amount}
                  onChange={e => setAnalysisData({...analysisData, tax_amount: Number(e.target.value)})}
                  className="w-full bg-[#09090b] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1">Payment Method</label>
                <input
                  type="text"
                  value={analysisData.payment_method}
                  onChange={e => setAnalysisData({...analysisData, payment_method: e.target.value})}
                  className="w-full bg-[#09090b] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1">Category</label>
                <select
                  value={analysisData.category}
                  onChange={e => setAnalysisData({...analysisData, category: e.target.value})}
                  className="w-full bg-[#09090b] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50"
                >
                  {Object.entries(CATEGORIES).map(([key, cat]) => (
                    <option key={key} value={key}>{cat.label}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="pt-2">
              <label className="text-xs text-[var(--text-secondary)] block mb-1">AI Summary</label>
              <textarea
                value={analysisData.ai_summary}
                onChange={e => setAnalysisData({...analysisData, ai_summary: e.target.value})}
                rows={2}
                className="w-full bg-[#09090b] border border-white/[0.06] rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50 resize-none"
              />
            </div>
            
            <div className="pt-4 border-t border-white/[0.06]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-emerald-400">Items</h3>
                <button onClick={addItem} className="text-xs text-emerald-400 flex items-center gap-1 hover:text-emerald-300">
                  <Plus className="h-3 w-3" /> Add Item
                </button>
              </div>
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                {analysisData.items && analysisData.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex gap-2 items-start bg-white/[0.02] p-3 rounded-xl border border-white/[0.04]">
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        placeholder="Item Name"
                        value={item.item_name}
                        onChange={e => handleItemChange(idx, 'item_name', e.target.value)}
                        className="w-full bg-[#09090b] border border-white/[0.06] rounded-md px-2 py-1 text-xs text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50"
                      />
                      <div className="flex gap-2">
                        <input
                          type="number"
                          placeholder="Qty"
                          title="Quantity"
                          value={item.quantity}
                          onChange={e => handleItemChange(idx, 'quantity', Number(e.target.value))}
                          className="w-16 bg-[#09090b] border border-white/[0.06] rounded-md px-2 py-1 text-xs text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50"
                        />
                        <input
                          type="number"
                          placeholder="Unit Price"
                          title="Unit Price (₹)"
                          value={item.unit_price}
                          onChange={e => handleItemChange(idx, 'unit_price', Number(e.target.value))}
                          className="w-24 bg-[#09090b] border border-white/[0.06] rounded-md px-2 py-1 text-xs text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50"
                        />
                        <input
                          type="number"
                          placeholder="Total"
                          title="Total Price (₹)"
                          value={item.total_price}
                          onChange={e => handleItemChange(idx, 'total_price', Number(e.target.value))}
                          className="w-24 bg-[#09090b] border border-white/[0.06] rounded-md px-2 py-1 text-xs text-[var(--text-primary)] focus:outline-none focus:border-emerald-500/50"
                        />
                      </div>
                    </div>
                    <button onClick={() => removeItem(idx)} className="p-1.5 text-[var(--text-secondary)] hover:text-red-400 transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {(!analysisData.items || analysisData.items.length === 0) && (
                  <p className="text-xs text-[var(--text-secondary)] text-center py-4">No items extracted.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <AnimatePresence mode="wait">
        {!selectedFile ? (
          <motion.div key="dropzone-container">
            {error && (
              <div className="mb-4 flex items-center gap-2 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <motion.label
              key="dropzone"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              htmlFor="receipt-upload"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-12 transition-all duration-300 ${
                isDragging
                  ? 'border-emerald-400 bg-emerald-500/[0.06]'
                  : 'border-white/[0.08] bg-white/[0.02] hover:border-white/[0.15] hover:bg-white/[0.04]'
              }`}
            >
              <motion.div
                animate={isDragging ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04] border border-white/[0.06]"
              >
                <Upload
                  className={`h-7 w-7 ${isDragging ? 'text-emerald-400' : 'text-[var(--text-secondary)]'}`}
                  strokeWidth={1.5}
                />
              </motion.div>

              <p className="text-sm font-semibold text-[var(--text-primary)] mb-1">
                {isDragging ? 'Drop your receipt here' : 'Upload a receipt'}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mb-4">
                Drag & drop or click to browse
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                Supports JPG, PNG, WebP — Max 5MB
              </p>

              <input
                id="receipt-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleInputChange}
                className="hidden"
                aria-label="Upload receipt image"
              />
            </motion.label>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="card-base overflow-hidden"
          >
            {/* Preview Image */}
            <div className="relative aspect-[3/4] max-h-[400px] w-full overflow-hidden bg-black/30">
              {preview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={preview}
                  alt="Receipt preview"
                  className="h-full w-full object-contain"
                />
              )}

              {/* Scanning/Uploading overlay */}
              <AnimatePresence>
                {isScanning && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/70 flex items-center justify-center p-6"
                  >
                    {/* Scan line */}
                    <div className="absolute inset-x-4 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent scan-line" />
                    <div className="text-center z-10 w-full max-w-[280px]">
                      <div className="mb-4 h-10 w-10 mx-auto rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
                      <p className="text-sm font-medium text-emerald-400">Analyzing receipt...</p>
                      
                      {/* Progress Bar */}
                      {uploadProgress !== null && (
                        <div className="mt-4">
                          <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-400 transition-all duration-150"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-[var(--text-secondary)] mt-1.5 block">
                            {uploadProgress}% completed
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Remove button */}
              {!isScanning && (
                <button
                  onClick={resetAll}
                  className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-white/80 hover:text-white transition-colors"
                  aria-label="Remove image"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* File info & actions */}
            <div className="p-4">
              {error && (
                <div className="mb-4 flex items-center gap-2 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04]">
                  <ImageIcon className="h-5 w-5 text-[var(--text-secondary)]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                {!isScanning && !error && (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                )}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={startScan}
                disabled={isScanning}
                className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed hover:shadow-emerald-500/30"
              >
                {isScanning ? 'Analyzing...' : 'Scan Receipt'}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
