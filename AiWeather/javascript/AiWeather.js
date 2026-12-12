// Implementation: fetches OpenWeatherMap weather/geocoding and AQICN AQI data, then queries Gemini 2.0 Flash for weather insights.
import { GoogleGenerativeAI } from "@google/generative-ai";

// Access environment variables from window.ENV
const open_api = window.ENV?.OPENWEATHER_API_KEY 
const aqicn_api = window.ENV?.AQICN_API_KEY 
const gemini_key = window.ENV?.GEMINI_API_KEY 

// Stores the most recent weather snapshot so the query button needs only one listener.
let latestWeather = null;

// gemini related stuffs
const genAI = new GoogleGenerativeAI(gemini_key);
const gemini_run = async (temperature, feels, city, weather, aqi, query_text) => {
    // For text-only input, use the gemini-pro model
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash"});
    const prompt = `
        taking the following weather data into consideration:
        current temperature: ${temperature}
        feels like temperature: ${feels}
        name of the city: ${city}
        current weather condition: ${weather}
        air quality index: ${aqi}
        based on the question: ${query_text} generate your response in not more than 100 words. If question you received is an empty text, just say that you need a question to answer and refrain from saying anything else. Use emojis whenever required and generate a funny response.
        `
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    console.log(query_text)
    // document.write(text)
    // console.log(text);
    document.getElementById("weather-description").textContent = text;
}

const getweatherinfo = (lat, long, aqicn_url, open_api) => {

// weather related stuffs beings from here

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${long}&appid=${open_api}&units=metric`

    // fetch weather data
    fetch(url)
        .then(response => {
            return response.json();
        })

        .then(data => {
            
            let current_temperature = data['main']['temp']
            let feels_like = data['main']['feels_like']
            let city_name = data['name']
            let weather_condition = data['weather'][0]['description']

            get_basicinfo(current_temperature, feels_like, city_name, weather_condition)
        })

 const get_basicinfo = (current_temperature, feels_like, city_name, weather_condition) => {
        fetch(aqicn_url)
        .then(response => {
            return response.json();
        })
        .then(data => {
            let aqi = data['data']['aqi']
            const fields = [
                [".temp", "Temperature", current_temperature],
                [".feels-like", "Feels Like", feels_like],
                [".city", "City", city_name],
                [".condition", "Condition", weather_condition],
                [".aqi", "AQI", aqi],
            ];

            for (const [selector, label, value] of fields) {
                document.querySelector(selector).textContent = `${label}: ${value}`;
            }

            latestWeather = { current_temperature, feels_like, city_name, weather_condition, aqi };
        })
    }


}

// get current location on button press
const getcoords = () => {
    navigator.geolocation.getCurrentPosition(position => {
        let lat = position.coords.latitude;
        let long = position.coords.longitude;
        const aqicn_url = `https://api.waqi.info/feed/geo:${lat};${long}/?token=${aqicn_api}`
        getweatherinfo(lat, long, aqicn_url, open_api)
    })
}

// get location throgh text box
const start = () => {
    // let unit = "metric"
    let city = document.getElementById("location-name").value

// use api key in URL
    const aqicn_url = `https://api.waqi.info/feed/${city}/?token=${aqicn_api}`
    const geocode = `https://api.openweathermap.org/geo/1.0/direct?q=${city},&limit=1&appid=${open_api}`

    fetch(geocode)
    .then(response => {
        return response.json()
    })

    .then(data => {
        console.log(data);
        let lat = data[0]['lat']
        let long = data[0]['lon']
        getweatherinfo(lat, long, aqicn_url, open_api);

        
    })
}

document.getElementById("fetchinfo").addEventListener("click", () =>{start()});
document.getElementById("current-location").addEventListener("click", () => {getcoords()});
document.getElementById("query-btn").addEventListener("click", () => {
    if (!latestWeather) {
        document.getElementById("weather-description").textContent = "Fetch weather for a location first!";
        return;
    }
    const query_text = document.getElementById("query-txt").value;
    gemini_run(
        latestWeather.current_temperature,
        latestWeather.feels_like,
        latestWeather.city_name,
        latestWeather.weather_condition,
        latestWeather.aqi,
        query_text
    );
});
