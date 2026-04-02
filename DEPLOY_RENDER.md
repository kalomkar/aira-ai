# Deploy Aira on Render

This setup gives you one public link that opens on mobile anywhere.

## What you need

- A GitHub account
- A Render account
- A `GROQ_API_KEY`
- Optional: a MongoDB Atlas URI if you want chat history to persist after restarts

## Steps

1. Create a new GitHub repository and push this project.
2. In Render, choose `New +` -> `Blueprint`.
3. Connect the GitHub repo and select this project.
4. Render will detect [`render.yaml`](./render.yaml) and create one web service.
5. Add these environment variables in Render:
   - `GROQ_API_KEY`
   - `MONGODB_URI` (optional)
6. Click deploy.
7. After deploy finishes, open the Render app URL on your phone.

## Notes

- The frontend and backend are served from the same URL.
- If `MONGODB_URI` is not set, the app still works, but chat history uses temporary memory and can reset when the server restarts.
- Voice, camera, and mic features depend on the mobile browser permissions.
