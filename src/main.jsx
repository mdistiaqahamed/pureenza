    import { StrictMode } from 'react'
    import { createRoot } from 'react-dom/client'
    import './index.css'
import './premium.css'
import './anim3d.css'
import startAnim3d from './anim3d.js'
import startScrollReveal from './scrollReveal.js'
import startScrollEffects from './scrollEffects.js'
import startControls from './controls.js'
import startIntro from './intro.js'
import startTilt from './tilt3d.js'
    import App from './App.jsx'

    createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>,
    )

startScrollReveal(document.getElementById('root'))
startScrollEffects(document.getElementById('root'))
startControls()
startIntro()
startTilt(document.getElementById('root'))
startAnim3d(document.getElementById('root'))
