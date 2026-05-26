import { useEffect, useState } from "react";

export default function App() {
  const [city, setCity] = useState("Berlin");
  const [coords, setCoords] = useState({
    lat: 52.52,
    lon: 13.41,
  });

  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch coordinates from city name
  const fetchCoords = async (place) => {
    try {
      setLoading(true);

      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${place}`
      );

      const data = await res.json();

      if (data.results && data.results.length > 0) {
        setCoords({
          lat: data.results[0].latitude,
          lon: data.results[0].longitude,
        });

        setCity(data.results[0].name);
      } else {
        alert("City not found");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to fetch location");
    } finally {
      setLoading(false);
    }
  };

  // Fetch weather using coordinates
  const fetchWeather = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current_weather=true&hourly=temperature_2m,relativehumidity_2m`
      );

      const data = await res.json();

      setWeather(data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch weather");
    } finally {
      setLoading(false);
    }
  };

  // Refetch weather whenever coords change
  useEffect(() => {
    fetchWeather();
  }, [coords]);

  const handleSearch = () => {
    if (city.trim()) {
      fetchCoords(city);
    }
  };

  if (loading && !weather) {
    return <div className="text-white p-10">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-blue-900 text-white p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">
        How’s the sky looking today?
      </h1>

      {/* Search */}
      <div className="flex justify-center mb-8 gap-2">
        <input
          className="px-4 py-2 rounded-lg text-black w-64"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Search for a place..."
        />

        <button
          onClick={handleSearch}
          className="bg-blue-500 px-4 py-2 rounded-lg hover:bg-blue-600"
        >
          Search
        </button>
      </div>

      {/* Weather Cards */}
      {weather && (
        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Weather */}
          <div className="md:col-span-2 bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold">{city}</h2>

            <div className="flex items-center justify-between mt-4">
              <p className="text-6xl font-bold">
                {weather.current_weather?.temperature}°
              </p>

              <span className="text-5xl">☁️</span>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-6 text-sm">
              <div>
                <p className="opacity-70">Wind</p>
                <p>{weather.current_weather?.windspeed} km/h</p>
              </div>

              <div>
                <p className="opacity-70">Humidity</p>
                <p>
                  {weather.hourly?.relativehumidity_2m?.[0]}%
                </p>
              </div>

              <div>
                <p className="opacity-70">Feels Like</p>
                <p>
                  {weather.current_weather?.temperature - 2}°
                </p>
              </div>
            </div>
          </div>

          {/* Hourly Forecast */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 shadow-lg">
            <h3 className="mb-4 font-semibold">
              Hourly Forecast
            </h3>

            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {weather.hourly?.temperature_2m
                ?.slice(0, 8)
                .map((temp, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center bg-white/5 p-2 rounded-lg"
                  >
                    <span>
                      {weather.hourly.time[i]
                        .split("T")[1]
                        .slice(0, 5)}
                    </span>

                    <span>{temp}°</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}