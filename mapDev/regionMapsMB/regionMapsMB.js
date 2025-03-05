    //  get title of parent HTML to set specfic label positions
    var docTitle = document.title;
    var mapSpecificCSS = setPage(docTitle);

function pointerCursor(map){
  //removes the grabby hand cursor, since there is no pan or zoom  
    map.on('load', function () {
        // Set the cursor to pointer when the map is loaded
        map.getCanvas().style.cursor = 'pointer';
      });

}





function hoverCountry(map) {

    let hoveredPolygonId = null;

    // map.on('mousemove', 'ne-10m-admin-0-countries_fill', (e) => {
    map.on('mousemove', 'Calendar Map Regions', (e) => {
        

        if (e.features.length > 0) {

            if (hoveredPolygonId !== null) {
        //         map.setFeatureState(
        //             { source: 'ne_10m_admin_0_countries_usa-8i7n6d', id: infographics.bsjiigkj },
        //             { hover: false }
        //         );
            }
            hoveredPolygonId = e.features[0].id;
            console.log(e.features[0]);
            console.log(hoveredPolygonId);
        //     map.setFeatureState(
        //         { source: 'ne_10m_admin_0_countries_usa-8i7n6d', id: infographics.bsjiigkj },
        //         { hover: true }
        //     );


        map.setPaintProperty('Calendar Map Regions', 'fill-color', [
            'match',
            ['get', "id"],
            hoveredPolygonId, 'red',
            /* other */ 'green'
            ]); 

            console.log(hoveredPolygonId)
        }
    });
}

    // map.on('load', () => {
    //     map.addSource('ne_10m_admin_0_countries_usa-8i7n6d', {
    //         'type': 'vector',
    //         'url': 'https://console.mapbox.com/studio/tilesets/infographics.bsjiigkj'
    //     })

    //     map.addLayer({
    //         'id': 'country-fills',
    //         'type': 'fill',
    //         'source': 'ne_10m_admin_0_countries_usa-8i7n6d',
    //         'paint': {
    //                 'fill-color': '#808080',
    //                 'fill-opacity': [
    //                     'case',
    //                     ['boolean', ['feature-state', 'hover'], false],
    //                     1,
    //                     0.5
    //                 ]
    //             }
    //     })
    

    
//     })

   
// }
