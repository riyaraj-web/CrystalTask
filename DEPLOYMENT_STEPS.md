# Deployment & Submission Steps

Follow these steps to complete your submission:

## Step 1: Create GitHub Repository

1. Go to **https://github.com/new**
2. Create a new repository:
   - Name: `crystal-people-lite` (or any name)
   - Description: "AI-assisted performance review tool for monthly check-ins"
   - **Keep it PUBLIC** so reviewers can access it
   - **Do NOT** initialize with README (we already have one)
3. Copy the repository URL (e.g., `https://github.com/yourusername/crystal-people-lite.git`)

4. Run these commands in your project directory:

```bash
git remote add origin https://github.com/yourusername/crystal-people-lite.git
git branch -M main
git push -u origin main
```

5. **Copy the GitHub URL** for your submission

---

## Step 2: Deploy to Vercel

### Option A: Deploy via GitHub (Recommended)

1. Go to **https://vercel.com/new**
2. Click **"Import Git Repository"**
3. Connect your GitHub account if needed
4. Select your `crystal-people-lite` repository
5. Configure project:
   - **Framework Preset**: Vite
   - **Build Command**: `vite build` (auto-detected)
   - **Output Directory**: `dist` (auto-detected)
6. Click **"Deploy"**
7. Wait 2-3 minutes for first deployment

### Option B: Deploy via CLI

```bash
cd c:\Users\royal\OneDrive\Desktop\CrystalGroup
npx vercel --prod
```

Follow the prompts:
- Link to existing project? **N**
- Project name: `crystal-people-lite`
- Directory: `.` (current directory)
- Want to modify settings? **N**

---

## Step 3: Add Environment Variables to Vercel

After deployment:

1. Go to your Vercel dashboard: **https://vercel.com/dashboard**
2. Click on your `crystal-people-lite` project
3. Go to **Settings** → **Environment Variables**
4. Add these 3 variables (copy from your `.env.local`):

   **Variable 1:**
   - Key: `VITE_SUPABASE_URL`
   - Value: `https://xkwkdxnzdqireqrrqdbm.supabase.co`
   - Environment: **Production, Preview, Development** (all selected)

   **Variable 2:**
   - Key: `VITE_SUPABASE_ANON_KEY`
   - Value: `[your long Supabase anon key]`
   - Environment: **Production, Preview, Development** (all selected)

   **Variable 3:**
   - Key: `GROQ_API_KEY`
   - Value: `[your Groq API key starting with gsk_]`
   - Environment: **Production, Preview, Development** (all selected)

5. Click **"Save"** for each variable

---

## Step 4: Redeploy with Environment Variables

After adding environment variables:

1. Go to **Deployments** tab
2. Click the **"..."** menu on the latest deployment
3. Click **"Redeploy"**
4. Wait for deployment to complete (~2 minutes)

Your app will now have full AI functionality!

---

## Step 5: Test Your Deployed App

1. Open your Vercel URL (e.g., `https://crystal-people-lite.vercel.app`)
2. Login as manager: `neha` / `crystal`
3. Submit a review for an employee
4. Try the **"Draft from my notes"** button (should work now!)
5. Try the **"Check for fairness"** button
6. Logout and login as employee: `aarav` / `crystal`
7. Try the **"Summarise my progress"** button

If all 3 AI features work, you're ready to submit! ✅

---

## Step 6: Update SUBMISSION.md with Links

1. Open `SUBMISSION.md`
2. Replace these placeholders:

   **Hosted Application:**
   ```
   **Live Demo**: https://crystal-people-lite.vercel.app
   ```

   **GitHub Repository:**
   ```
   **Repository**: https://github.com/yourusername/crystal-people-lite
   ```

3. Save the file
4. Commit and push:
   ```bash
   git add SUBMISSION.md
   git commit -m "Add deployment links to submission"
   git push
   ```

---

## Step 7: Prepare Submission Materials

You now have everything needed:

### ✅ 1. Hosted Tool Link
Your Vercel URL: `https://crystal-people-lite.vercel.app`

### ✅ 2. GitHub Link
Your GitHub repo: `https://github.com/yourusername/crystal-people-lite`

### ✅ 3. One-Page Technical Document
Choose one of:
- `SUBMISSION.md` (comprehensive submission document)
- `docs/TECHNICAL.md` (detailed technical documentation)
- Or both!

### ✅ 4. Short Note on AI Design
Already included in `SUBMISSION.md` under "Why This AI Design?" section

---

## 📋 Final Submission Checklist

- [ ] GitHub repository created and code pushed
- [ ] Vercel deployment successful
- [ ] All 3 environment variables added to Vercel
- [ ] App redeployed with environment variables
- [ ] Tested all 3 AI features in production
- [ ] Updated SUBMISSION.md with deployment links
- [ ] Committed and pushed updated SUBMISSION.md
- [ ] Ready to submit!

---

## 🆘 Troubleshooting

### "Missing environment variables" error
→ Check that all 3 variables are added in Vercel → Settings → Environment Variables  
→ Redeploy after adding them

### AI buttons don't work in production
→ Check that GROQ_API_KEY is correct in Vercel  
→ Check Vercel function logs for errors

### "Failed to load reviews"
→ Check that Supabase URL and anon key are correct  
→ Verify database schema was run successfully

---

## 🎉 You're Done!

Your submission includes:
1. ✅ Live demo with full AI functionality
2. ✅ Public GitHub repository with clean code
3. ✅ Comprehensive technical documentation
4. ✅ Clear explanation of AI design decisions

**Great work!** 🚀
