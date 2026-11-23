git config --global user.name
git config --global user.email

Remove the old username and email:
git config --global --unset user.name
git config --global --unset user.email
(git credential-manager erase)(It will ask for input. Enter:
protocol=https
host=github.com)
Step 2: Add your GitHub account
Set your GitHub username and email:
git config --global user.name "Your GitHub Username"
git config --global user.email "yourmail@gmail.com"
Check:
git config --global --list

git clone https://github.com/username/project.git
cd project
git status

Step 4: Create branches
Check existing branches:
git branch

Create a new branch:
git branch development

Create another branch:
git branch testing

Check branches:
git branch

Create and switch to a branch in one command:
git switch -c feature

Switch back to main:
git switch main
---------------------------
Step 6: Make changes and add files
After editing or creating project files:

Check changes:
git status

Add all files:
git add .

Commit changes:
git commit -m "Initial commit"

tep 7: Push your project to GitHub
Push the current branch:
git push -u origin main
For development:
git switch development
git push -u origin development


For testing:
git switch testing
git push -u origin testing
for latest changes 
git pull origin main

---------
Step 9: Merge branches
Suppose you want to merge development into main.

First switch to main:
git switch main


Merge development:
git merge development


Push updated main:
git push origin main
=====================================
1. Account setup
Start

git config --global --unset user.name
git config --global --unset user.email
git config --global user.name "Username"
git config --global user.email "email@gmail.com"



2. Clone project
git clone URL
cd project



3. Create branches
git branch development
git branch testing



4. Switch branches
git switch development
git switch testing
git switch main



5. Add and commit
git add .
git commit -m "Changes"



6. Push to GitHub
git push -u origin main



7. Pull updates
git pull origin main



8. Merge
git switch main
git merge development
git push origin main
