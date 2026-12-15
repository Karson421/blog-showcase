# Team Blog Showcase

A full-stack blog application built as a university team project. The app brings together article browsing, comments, likes and account features.

## Project source and attribution

- Source project: `UOA-PGCERT-LY-2024/project-group-1`, a private team repository.
- This repository is a separate working copy. It has a new Git history and does not change the source repository.
- This was a team project. This showcase does not claim that Karson built the full application alone.
- Draft contribution areas from the project notes include account-related frontend and backend work, Svelte UI, avatar upload and preview, and some comment-state behavior. Karson will confirm the final scope before this copy is made public.
- No teammate names or contact details are reproduced here.

## Technology

SvelteKit, JavaScript, Node.js, Express and SQLite.

## Run locally

Use a recent Node.js LTS release.

1. In `backend/`, run `npm install`.
2. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`.
3. In `backend/`, run `npm start`. The app creates a new empty local SQLite database from the demo schema.
4. In `frontend/`, run `npm install` and `npm run dev -- --host 127.0.0.1 --port 5175`.
5. Open `http://127.0.0.1:5175`.

The local database starts empty. No original account or article records are included. The front page and empty article-list API were verified locally. Account, posting, upload and comment flows have not all been verified end to end.

## Configuration and scope

Local environment files, generated databases, dependencies and build output are excluded. Image files are included with the source snapshot. Confirm the team's and image owners' sharing terms before public release. This repository has no open-source license.
