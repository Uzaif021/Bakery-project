import ReactDOM from 'react-dom/client';
import '@fontsource/playfair-display/500.css';
import '@fontsource/playfair-display/600.css';
import '@fontsource/playfair-display/700.css';
import '@fontsource/poppins/300.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import './index.css';
import App from './App.jsx';
import { createStorage, initializeLocalData } from './utils/storage.js';

// Initialize local data once, synchronously, before rendering. Valid existing data is preserved.
const storage = createStorage();
const startup = initializeLocalData(storage);

ReactDOM.createRoot(document.getElementById('root')).render(<App startup={startup} />);
