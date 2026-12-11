# React + Vite

## Firebase CMS

The public website reads `projects`, `team`, `services`, `serviceCategories`, `homeSections/main`, and `contact/main` from the same Firestore project as `admin/`. Set `VITE_FB_API_KEY` and `VITE_FB_PROJECT_ID` in the website's local `.env` and production hosting environment. Use the same Firebase project values as `admin/.env`.

Firestore rules must allow public reads for these content collections. Admin writes require the signed-in admin email to be listed in `admin/firestore.rules`; deploy the rules from the Firebase Console after replacing its example email addresses.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
