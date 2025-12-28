import { useState } from "react";
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState(""); // 'current' or 'forecast'
  const [bgClass, setBgClass] = useState("default-bg");

  const API_KEY = "593d294412504db6b0c172745252712"; // replace with your key

  // Reset the app state
  const resetApp = () => {
    setCity("");
    setCurrentWeather(null);
    setForecast([]);
    setError("");
    setLoading(false);
    setActiveSection("");
    setBgClass("default-bg");
  };

  const getBackgroundClass = (condition) => {
    condition = condition.toLowerCase();
    if (condition.includes("sun") || condition.includes("clear")) return "sunny-bg";
    if (condition.includes("cloud")) return "cloudy-bg";
    if (condition.includes("rain") || condition.includes("thunder")) return "rainy-bg";
    if (condition.includes("snow")) return "snowy-bg";
    if (condition.includes("night")) return "night-bg";
    return "default-bg";
  };

  const getCurrentWeather = async () => {
    if (!city.trim()) {
      setError("Please enter a city name");
      return;
    }

    setLoading(true);
    setError("");
    setCurrentWeather(null);
    setForecast([]);
    setActiveSection("current");

    try {
      const response = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(
          city
        )}&days=1&aqi=no&alerts=no`
      );

      const data = await response.json();
      if (data.error) {
        setError(data.error.message || "City not found");
      } else {
        const weatherData = {
          location: data.location.name + ", " + data.location.country,
          ...data.current,
          sunrise: data.forecast.forecastday[0].astro.sunrise,
          sunset: data.forecast.forecastday[0].astro.sunset,
        };
        setCurrentWeather(weatherData);
        setBgClass(getBackgroundClass(weatherData.condition.text));
      }
    } catch (err) {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const getForecast = async () => {
    if (!city.trim()) {
      setError("Please enter a city name");
      return;
    }

    setLoading(true);
    setError("");
    setCurrentWeather(null);
    setForecast([]);
    setActiveSection("forecast");

    try {
      const response = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(
          city
        )}&days=10&aqi=no&alerts=no`
      );

      const data = await response.json();
      if (data.error) {
        setError(data.error.message || "City not found");
      } else {
        setForecast(data.forecast.forecastday);
        setCity(data.location.name + ", " + data.location.country);
        setBgClass(getBackgroundClass(data.forecast.forecastday[0].day.condition.text));
      }
    } catch (err) {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`app ${bgClass}`}>
      <h1 className="clickable-title" onClick={resetApp}>
        Weather App
      </h1>

      <div className="search">
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={getCurrentWeather}>Current Weather</button>
        <button onClick={getForecast}>10-Day Forecast</button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}

      {/* Current Weather */}
      {currentWeather && (
        <div key="current" className={`current-weather fade-in`}>
          <h2>{currentWeather.location}</h2>
          <p className="current-temp">
            {currentWeather.temp_c}°C — {currentWeather.condition.text}
          </p>
          <img
            src={currentWeather.condition.icon}
            alt={currentWeather.condition.text}
          />
          <p>
            Humidity: {currentWeather.humidity}% | Wind: {currentWeather.wind_kph} kph
          </p>
          <p>Pressure: {currentWeather.pressure_mb} mb</p>
          <p>Sunrise: {currentWeather.sunrise} | Sunset: {currentWeather.sunset}</p>
        </div>
      )}

      {/* Forecast */}
      {forecast.length > 0 && (
        <div key="forecast" className={`forecast-grid fade-in`}>
          {forecast.map((day) => (
            <div key={day.date} className="forecast-card hover-scale">
              <p className="date">{day.date}</p>
              <img src={day.day.condition.icon} alt={day.day.condition.text} />
              <p>{day.day.condition.text}</p>
              <p className="temp-range">
                {day.day.mintemp_c}°C / {day.day.maxtemp_c}°C
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
