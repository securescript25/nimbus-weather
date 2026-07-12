Nimbus Weather

Nimbus Weather is a modern, responsive weather application built with React and Vite. It provides a fast, clear, and accessible experience across desktop and mobile devices while supporting both English and Arabic.

Overview

The application presents current weather conditions, hourly forecasts, and a seven-day outlook through a clean and responsive interface. Users can search for cities in either English or Arabic, access weather information for their current location, and save frequently viewed cities for faster access.

Nimbus Weather also provides contextual recommendations based on temperature, precipitation, and wind conditions. These insights help users make practical decisions, such as carrying an umbrella, choosing a suitable time for outdoor activities, or taking extra care while driving.

Language Support

Nimbus Weather supports English and Arabic throughout the interface. Switching languages updates all labels, weather descriptions, recommendations, dates, and interface directions automatically.

The application uses left-to-right layout for English and right-to-left layout for Arabic, ensuring a natural experience for users of both languages. The selected language is stored locally and restored during future visits.

Weather Information

The application displays current temperature, apparent temperature, humidity, wind speed, visibility, atmospheric pressure, sunrise, and sunset times. It also provides an hourly forecast with precipitation probability and a complete seven-day forecast showing daily conditions and minimum and maximum temperatures.

Weather conditions are represented with clear icons and translated descriptions to make the information easy to understand at a glance.

City Search and Location

Users can search for cities using either Arabic or English names. The search system resolves the city into geographic coordinates before retrieving its weather information.

Nimbus Weather can also use the browser’s Geolocation API to display weather conditions for the user’s current position. Location access is requested only after the user selects the location feature and remains subject to browser permission controls.

Frequently viewed cities can be saved locally as favorites, allowing users to move between locations without repeating searches.

Appearance and Units

The interface supports light and dark themes and adapts automatically to different screen sizes. The selected theme is saved locally so that the application remembers the user’s preference.

Temperature units can be switched between Celsius and Fahrenheit. Wind speed values are adjusted accordingly to maintain consistent and understandable measurements.

Data Source

Nimbus Weather uses Open-Meteo for geocoding, current conditions, hourly forecasts, and daily weather data. Open-Meteo is a free weather service that does not require an API key, which means the project can run immediately without account registration or secret environment variables.

Technology

Nimbus Weather is developed with React for component-based interface rendering and Vite for fast local development and optimized production builds. Lucide React provides the application’s visual icons, while browser storage preserves language, theme, unit, and favorite-city preferences.

The project currently operates as a client-side application and does not require a dedicated backend server.

Installation

Make sure Node.js and npm are installed before running the project. Open a terminal inside the project directory and install the required dependencies.

npm install

Start the local development server with:

npm run dev

Vite will display a local address in the terminal, usually:

http://localhost:5173

Open that address in a web browser to use the application.

Production Build

Create an optimized production version with:

npm run build

The generated files will be placed inside the dist directory. This directory can be deployed to static hosting services such as GitHub Pages, Vercel, Netlify, Cloudflare Pages, or Hostinger.

To preview the production build locally, run:

npm run preview
Privacy

Nimbus Weather does not require an account and does not send saved preferences to a private application server. Language, theme, unit, and favorite-city selections are stored in the user’s browser.

Location information is requested only when the current-location feature is used. Access can be denied or revoked at any time through the browser’s privacy settings.
