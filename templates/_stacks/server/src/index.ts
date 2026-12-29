// Starts the server. `npm start` builds the app and runs this file.
import { createApp } from "./app.js";

const port = Number(process.env.PORT ?? 3000);
createApp().listen(port, () => console.log(`{{APP_NAME}} is running at http://localhost:${port}`));
