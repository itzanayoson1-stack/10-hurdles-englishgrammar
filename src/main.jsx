import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Analytics } from '@vercel/analytics/react'
import { pageView } from './utils/metrics'

const production = import.meta.env.PROD && ['tenhurdles.com', 'www.tenhurdles.com'].includes(location.hostname)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    {production && <Analytics beforeSend={pageView} />}
  </React.StrictMode>,
)
