# SMV Operation Master - Windows app (built by GitHub)

You do not need to install anything on your PC. GitHub builds the .exe for you.

## Steps
1. On github.com click **New repository**. Name it (for example `smv-app`) and click **Create repository**.
2. Click **uploading an existing file**. Drag in EVERYTHING from this folder, including the `.github` and `build` folders. Click **Commit changes**.
3. Open the **Actions** tab. The job **Build Windows exe** starts by itself (about 3-5 minutes). Wait for the green tick.
4. Click that finished run. At the bottom, under **Artifacts**, download **SMV-Operation-Master-Windows**. Unzip it.
5. You get two files:
   - `SMV-Operation-Master.exe`: single file, just double-click (no install).
   - `SMV-Operation-Master-Setup.exe`: installs with a Start menu / desktop shortcut.

If Windows says "Windows protected your PC": click **More info**, then **Run anyway**. This appears because the app is not code-signed.

## Where your data is
By default `Documents\SMV Operation Master\smv_master_db.json` - saved automatically after every change.
A copy of each day is kept in the same folder under `daily-copies` (last 30 days).
Click **Data folder** in the app to see the path, open it, or **Change folder...** to choose any other folder
(for example on another drive). If the new folder is empty your data is copied there; if it already holds a
smv_master_db.json the app switches to that data. The choice is remembered.

## In the app
- **Backup**: opens the normal Windows "Save as" window. Choose any folder.
- **Auto-backup**: choose a folder once. The app then writes the daily backup file there by itself.
- **Download All Operations** (OB sheets tab): one ZIP file with an Excel file for every OB sheet.
- **Restore backup...**: load a backup file (also the old smv_master_db.json) to replace the current data.
- First start: the app asks you to load a backup file or start empty.

## Update the app later
Upload the new index.html to the same repository (Add file > Upload files). GitHub builds a new exe automatically.

---
# SELLING THE PROGRAM - license protection (one computer per license)

How it works: every copy of the program asks for a **license key**. The key is made by YOU, for ONE computer only
(it contains that computer's Machine ID, signed with your private key). If a buyer copies the program or the key to
another computer, it refuses to start there. The program cannot be used without your key.

## One-time setup (owner)
1. Open **OWNER-license-tool.html** (double-click, any browser). Click **Create my keys**.
   - It downloads `smv-private-key.json`. **Keep it secret and keep a backup.** Never put it on GitHub or give it to anyone.
   - It shows the **public key**. Copy it.
2. In your GitHub repository open the file **public-key.json** (pencil icon), replace everything with the public key, and **Commit changes**.
3. GitHub builds the program again (Actions tab). Download the exe as before.
   (A program built before step 2 shows "built without the owner's public key" and cannot be activated.)

## Every sale
1. Give the buyer the **exe** (and your LICENSE-TERMS.txt). Do NOT give the index.html, this project, or the GitHub link.
2. The buyer starts the exe. An **Activate** window shows the buyer's **Machine ID**. The buyer sends it to you.
3. You open OWNER-license-tool.html, choose `smv-private-key.json`, type the customer name, paste the Machine ID, optionally set an end date, click **Create license key**.
4. Send the key to the buyer. The buyer pastes it into the Activate window. Done: the program starts and shows "Licensed to <name>".
5. The tool keeps a list of all licenses you issued (download it as CSV now and then).
You also need a license for your own computer: do steps 2-4 for yourself.

## Good to know
- New computer, or Windows reinstalled: the Machine ID changes, so the buyer needs a new key from you.
- The license check protects against ordinary copying and reselling. Nothing on a PC can be made 100% unbreakable
  against an expert who modifies the program, so also use the LICENSE-TERMS.txt with every sale.
- The plain **index.html** (browser / GitHub Pages version) has NO license check. Do not sell or publish it, and make
  the GitHub repository private / switch GitHub Pages off before you sell.
- Windows may show "Windows protected your PC" for an unsigned program: More info -> Run anyway.
