//  get title of parent HTML to set specfic label positions
var docTitle = document.title;
// var mapSpecificCSS = setPage(docTitle);


// colors
const regionColors = {
    "North America": "#6c9993",
    "Northern America": "#6c9993",

    "Latin America/Caribbean islands": "rgb(179, 138, 37)",
    "Central America":"rgb(179, 138, 37)",
    "Caribbean":"rgb(179, 138, 37)",
    "South America":"rgb(179, 138, 37)",

    "Middle East": "#bb6d5a",
    "Western Asia": "#bb6d5a",

    "Eastern Europe": "#d87e35",
    "Northern Europe": "#d87e35",
    "Western Europe": "#d87e35",
    "Southern Europe": "#d87e35",

    "Asia/Australia/Pacific":"rgb(161, 157, 118)",
    "Central Asia": "rgb(161, 157, 118)",
    "Southern Asia": "rgb(161, 157, 118)",
    "Western Asia": "rgb(161, 157, 118)",
    "Eastern Asia": "rgb(161, 157, 118)",
    "Micronesia": "rgb(161, 157, 118)",
    "South-Eastern Asia": "rgb(161, 157, 118)",
    "Seven Seas (open ocean)": "rgb(161, 157, 118)",
    "Melanesia": "rgb(161, 157, 118)",
    "Asutralia and New Zealand": "rgb(161, 157, 118)",

    "Northern Africa":"#946b84",
    "Middle Africa":"#946b84",
    "Eastern Africa":"#946b84",
    "Southern Africa":"#946b84",
    "Western Africa":"#946b84",

    "Fallback":"rgb(170, 170, 170)"
    // Add more regions here if needed
};

const darkRegionColors = {
    "North America": "rgb(165, 209, 203)",
    "Northern America": "rgb(165, 209, 203)",


    "Latin America/Caribbean islands":"rgb(255, 230, 167)",
    "Central America":"rgb(255, 230, 167)",
    "South America":"rgb(255, 230, 167)",
    "Caribbean":"rgb(255, 230, 167)",

    "Middle East":"rgb(236, 190, 179)",
    "Western Asia":"rgb(236, 190, 179)",


    "Asia/Australia/Pacific": "rgb(214, 211, 175)",
    "Central Asia": "rgb(214, 211, 175)",
    "Southern Asia": "rgb(214, 211, 175)",
    "Western Asia": "rgb(214, 211, 175)",
    "Eastern Asia": "rgb(214, 211, 175)",
    "Micronesia": "rgb(214, 211, 175)",
    "South-Eastern Asia": "rgb(214, 211, 175)",
    "Seven Seas (open ocean)": "rgb(214, 211, 175)",
    "Melanesia": "rgb(214, 211, 175)",
    "Asutralia and New Zealand": "rgb(214, 211, 175)",

    "Eastern Europe":"rgb(247, 207, 175)",
    "Northern Europe": "rgb(247, 207, 175)",
    "Western Europe": "rgb(247, 207, 175)",
    "Southern Europe": "rgb(247, 207, 175)",

   
    "Northern Africa":"rgb(206, 192, 212)",
    "Middle Africa":"rgb(206, 192, 212)",
    "Eastern Africa":"rgb(206, 192, 212)",
    "Southern Africa":"rgb(206, 192, 212)",
    "Western Africa":"rgb(206, 192, 212)",

    "Fallback":"rgb(223, 223, 223)"
}

function getContinentByCountryName(countryName) {
    // Query features in the "ne-10m-admin-0-countries_fill" layer by name ("NAME") to find the regions ("SUBREGION")


       // Check if the current page is ca.html
       if (document.title === "Central America Map" || window.location.pathname.includes("ca.html") || window.location.pathname.includes("sa.html")) {
        // Override for French Guiana in the Central America map
        if (countryName === "French Guiana" || countryName === "France") {
            return "Caribbean"; // Assign French Guiana to the Caribbean region
        }
    }

    // Special case for Turkey to override its continent
    if (countryName === "Turkey" || countryName === "Georgia" || countryName == "Abkhazia" || countryName == "Cyprus") {
        return "Eastern Europe"; 
    }

    if (countryName === "Iran" || countryName === "Saudi Arabia" || countryName === "Yemen" || countryName === "Oman"
        || countryName === "Syria" || countryName === "Lebanon" || countryName === "Israel" || countryName === "Jordan"
        || countryName === "Iraq" || countryName === "Armenia" || countryName === "Azerbaijan" || countryName === "Qatar"
        || countryName === "United Arab Emirates"
    ) {
        return "Middle East"; 
    }


    if (countryName === "South Sudan" || countryName === "Central African Republic" || countryName === "Ivory Coast"
        || countryName === "Western Sahara"
    ) {
        return "Middle Africa"; 
    }


    if (countryName === "Australia" || countryName === "Myanmar (Burma)" || countryName === "Myanmar" || countryName === "Burma" || countryName === "Hong Kong" 
        || countryName === "Cambodia" || countryName === "Singapore" || countryName === "Timor-Leste" || countryName === "Micronesia" || countryName === "Guam" 
        || countryName === "Federated States of Micronesia" || countryName === "Marshall Islands"  || countryName === "Solomon Islands"  
        || countryName === "Solomon Islands"  || countryName === "North Korea" || countryName === "South Korea"   || countryName === "Tuvalu"  || countryName === "New Zealand"  
        || countryName === "Wallis and Futana" || countryName === "Fiji" || countryName === "Tonga" || countryName === "Cook Islands" || countryName === "Samoa") {
        return "Central Asia"; 
    }

    if (countryName == "Dominican Rep." || countryName == "Dominican Republic"|| countryName == "Guadeloupe" || countryName == "Martinique"
        || countryName == "French Guiana" || countryName == "P.R." || countryName == "Puerto Rico" || countryName == "Falkland Islands (Islas Malvinas)"
        || countryName == "British Virgin Islands" || countryName == "Virgin Islands" || countryName == "Antigua and Barbuda" || countryName == "Saint Vincent and the Grenadines"
        || countryName == "South Georgia and South Sandwich Islands" || countryName == "Turks and Caicos Islands"
     ) {
        // console.log("Dominican Rep. found")
        return "Caribbean";
    }

    // Query features in the "ne-10m-admin-0-countries_fill" layer to find the regions  (look up )
    const features = map.queryRenderedFeatures({
        layers: ["ne-10m-admin-0-countries_fill"]
    });

    // Find the feature with the matching country name
    const matchingFeature = features.find(feature => feature.properties.NAME === countryName); 

    return matchingFeature ? matchingFeature.properties.SUBREGION : null; // EDIT REGION HERE

}

function recolor(map){
    //do all the recolor work
    map.setPaintProperty('Country Labels', 'text-color', [
        'match',
        ['get', 'name_en'], // Get the 'name_en' field dynamically
        ...map.queryRenderedFeatures({
            layers: ["Country Labels"] // Query 'Country Labels' layer
        }).flatMap(feature => {
            const countryName = feature.properties.name_en;
            const continent = getContinentByCountryName(countryName);
            // console.log("Continent for country (getContinentByCountryName):", countryName, "is", continent);
            return [countryName, regionColors[continent] || regionColors["Fallback"]];
        }),
        regionColors["Fallback"] // Default color
    ]);
}

function initializeMap(map){

    map.on('load', function (){
        // Set the cursor to pointer when the map is loaded
        map.getCanvas().style.cursor = 'pointer';

        map.addControl(new mapboxgl.AttributionControl({
            customAttribution: '<a href="https://nsrc.org/" target="_blank">NSRC</a> | <a href="https://infographics.uoregon.edu/" target="_blank">UO InfoGraphics Lab</a> '   
        }));

/*         map.setPaintProperty("Region Borders Top", 'line-width', ['interpolate', ['linear'], ['zoom'], 0, 1, 22, 10]);
        map.setPaintProperty("Region Borders Mid", 'line-width', ['interpolate', ['linear'], ['zoom'], 0, 1, 22, 10]);
        map.setPaintProperty("Region Borders Bottom", 'line-width', ['interpolate', ['linear'], ['zoom'], 0, 1, 22, 10]);
        map.setPaintProperty("Region Borders", 'line-width', ['interpolate', ['linear'], ['zoom'], 0, 1, 22, 10]); */

/*    
        these don't work for what we wanted. keeping this here to remind me that it doesn't work, so i don't try it again

    map.setPaintProperty("Region Borders Top", 'line-cap', 'round'); 
        map.setPaintProperty("Region Borders Top", 'line-join', 'round'); 
        map.setPaintProperty("Region Borders Mid", 'line-cap', 'round'); 
        map.setPaintProperty("Region Borders Mid", 'line-join', 'round'); 
        map.setPaintProperty("Region Borders Bottom", 'line-cap', 'round'); 
        map.setPaintProperty("Region Borders Bottom", 'line-join', 'round'); 
        //map.setLayoutProperty("Region Borders", 'visibility', 'none');  */



        //russia and Kazakhstan labels to show up better
        var points = {
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "geometry": {
                        "type": "Point",
                        "coordinates": [37.06, 58.66]  
                    },
                    "properties": {
                        "label": "Russia"
                    }
                },
                {
                    "type": "Feature",
                    "geometry": {
                        "type": "Point",
                        "coordinates": [35.2433, 39.9208] // Turkey (Ankara coordinates)
                    },
                    "properties": {
                        "label": "Turkey"
                    }
                },
                {
                    "type": "Feature",
                    "geometry": {
                        "type": "Point",
                        "coordinates": [17.6791, 43.9159] // Bosnia and Herzegovina (Sarajevo coordinates)
                    },
                    "properties": {
                        "label": "Bosnia and Herzegovina"
                    }
                },
                {
                    "type": "Feature",
                    "geometry": {
                        "type": "Point",
                        "coordinates": [15.6333, 78.2232] // Svalbard (Longyearbyen coordinates)
                    },
                    "properties": {
                        "label": "Svalbard"
                    }
                }
            ]
        };


        map.addSource('points', {
            'type': 'geojson',
            'data': points
        });

        // get colors from "Country Labels" layer in studio
        const labelCol = map.getLayer('Country Labels').paint["text-color"]
        const haloCol = map.getLayer('Country Labels').paint["text-halo-color"]
        const haloWidth = map.getLayer('Country Labels').paint["text-halo-width"]
        const countryLabelPaint =  map.getLayer('Country Labels').paint

        // Add a symbol layer to display labels
         map.addLayer({
            'id': 'points-layer',
            'type': 'symbol',
            'source': 'points',
            'layout': {  
                'text-field': ['get', 'label'],  
                'text-font': ['DIN Pro Medium', 'Arial Unicode MS Regular'],
                'text-size': 13.5,

                
                'text-halo-color': "#FFFFFF",
                'text-halo-width': 1.25  
                },
            'paint':countryLabelPaint
      
        }); 

        map.setPaintProperty('points-layer', 'text-color', '#d87e35'); // colors Russia (to confirm)




        // Set the paint property for the 'Country Labels' layer
        map.setPaintProperty('Country Labels', 'text-color', [
            'match',
            ['get', 'name_en'], // Get the 'name_en' field dynamically
            ...map.queryRenderedFeatures({
                layers: ["Country Labels"] // Query 'Country Labels' layer
            }).flatMap(feature => {
                const countryName = feature.properties.name_en;
                const continent = getContinentByCountryName(countryName);
                // console.log("Continent for country (getContinentByCountryName):", countryName, "is", continent);
                return [countryName, regionColors[continent] || regionColors["Fallback"]];
            }),
            regionColors["Fallback"] // Default color
        ]);


        map.setLayoutProperty('admin-1-boundary', 'visibility', 'none');
        map.setLayoutProperty('US States Top', 'visibility', 'none');
        map.setLayoutProperty('US States Mid', 'visibility', 'none');
        map.setLayoutProperty('US States Bottom', 'visibility', 'none');

        // Setup for hover
        let hoveredPolygonISO = null;

        map.on('mousemove', 'Country Labels', (e) => {
            // console.log(e.features[0].properties);
        });

        map.on('zoomend', 'ne-10m-admin-0-countries_fill', (e) => { 
            recolor(map); // Call the recolor function on zoom end
        });

        map.on('dragend', 'ne-10m-admin-0-countries_fill', (e) => { 
            recolor(map); // Call the recolor function on zoom end
        });


        // Handle hover
        map.on('mousemove', 'ne-10m-admin-0-countries_fill', (e) => {
            if (e.features.length > 0) {
                const countryName = e.features[0].properties["NAME"];
                let isoCode = e.features[0].properties["ISO_A2"];

                // Use ISO_A2_EH as a fallback if ISO_A2 equals -99; fixes a known bug with the Natural Earth dataset
                if (isoCode == "-99") {
                    isoCode = e.features[0].properties["ISO_A2_EH"];
                    console.warn(`Using ISO_A2_EH for ${countryName}: ${isoCode}`);
                }

                // console.log("Hovered Country:", countryName, "ISO Code:", isoCode);

                const continent = getContinentByCountryName(countryName);
                // console.log("Country:", countryName, "Continent:", continent);

                const textColor = regionColors[continent] || regionColors["Fallback"];
                // console.log("Text Color for", countryName, ":", textColor);

                const darkerColor = darkRegionColors[continent] || darkRegionColors["Fallback"];

                // console.log("Continent for country (hover function):", countryName, "is", continent);

                if (hoveredPolygonISO !== isoCode) {
                    hoveredPolygonISO = isoCode;
                
                    map.setPaintProperty('ne-10m-admin-0-countries_fill', 'fill-color', [
                        'match',
                        ['coalesce', 
                            ['case', ['==', ['get', 'ISO_A2'], '-99'], ['get', 'ISO_A2_EH'], ['get', 'ISO_A2']], // Fallback if ISO_A2 is -99
                            'transparent'
                        ],
                        hoveredPolygonISO, darkerColor,
                        'transparent'
                    ]);
                }
                
            }
        });

        // handle mousing away from the country layer
        map.on('mouseout', 'ne-10m-admin-0-countries_fill', (e) => {
            // RESET COLORS!!
            hoveredPolygonISO = null; // Reset the hovered country
            map.setPaintProperty('ne-10m-admin-0-countries_fill', 'fill-color','transparent');  
        });

        // handle a click
        map.on('click', 'ne-10m-admin-0-countries_fill', (e) => {
            let isoCode = e.features[0].properties["ISO_A2"];

            // Use ISO_A2_EH as a fallback if ISO_A2 equals -99
            if (isoCode === "-99") {
                isoCode = e.features[0].properties["ISO_A2_EH"];
                console.warn(`Using ISO_A2_EH for click event: ${isoCode}`);
            }

            const url = 'https://nsrc.org/db/lookup/country.php?ISO=' + isoCode;
            window.open(url, '_blank');
        });
    });
};

