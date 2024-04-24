// **  Adapted from  https://www.highcharts.com/stock/demo/compare **//
var chartCreated = false;
var listitems = '<option value=0>ALL COLLECTORS</option>';
var datapathIGL = 'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data'
var datapathNSRC = 'https://archive.routeviews.org/mapdata'
var arrayContainerIPV6=[]
var arrayContainerIPV4=[]

// get collector data
var collectorList={}
collectorList[0] = {
        "id":0,
        "name": "All collectors",
        "label": "All collectors",
        'data_IPV6': [],
        'data_IPV4': []
  }

function successCollectorList(data){
    // add downloaded data to list
//    console.log(data)
//    collectorList = data;
    
//    // add 0's to list
//    collectorList[99] = {
//        "id":"99",
//        "name": "All collectors",
//        "label": "All collectors"
//  }
//    
    $.each(data, function(key, value){
//      console.log(value.id) 
//      console.log(value.name) 
      collectorList[value.id] = value     
      listitems += '<option value=' + value.id + '>' + value.label + '</option>';
    //console.log(value.name )

    });
    
    $("#collectorListSelect").append(listitems);    
    // sort the select options (for efficiency, could/should sort during the initial loop)
    var my_options = $("#collectorListSelect option");
    var selected = $("collectorListSelect").text();

    my_options.sort(function(a,b) {
        if (a.text > b.text) return 1;
        if (a.text < b.text) return -1;
        return 0
    })

    $("#collectorListSelect").empty().append( my_options );
    $("#collectorListSelect").val(selected);
    $('#collectorListSelect').val(0); // set to first value

    // end sort
    
    loadData();
    // sumData();
}
    
// Get collector data //

// to do - replace with file that will be written to NSRC server
// note: to enable CORS access from pages.uoregon.edu added .htaccess file to the directory 
// see https://www.w3.org/wiki/CORS_Enabled
Papa.parse('https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collector.csv', {
	download: true,
    header: true,
    dynamicTyping: true,
	complete: function(results) {
//		console.log(results);
        successCollectorList(results.data)
	}
});



// Example: of manual collector list
//var collectorList = 
// {
//  0:{
//    "name": "All collectors",
//    "label": "All collectors"
//  },
//  1: {
//    "name": "route-views.flix",
//    "label": "flix"
//  },
//  2: {
//    "name": "route-views.chile",
//    "label": "chile"
// }




//$.each(collectorList, function(key, value){
//    listitems += '<option value=' + key + '>' + value.label + '</option>';
//    //console.log(value.name )
//});
//$("#collectorListSelect").append(listitems);



//to do: remove
var seriesOptionsPeerCount = [[],[]]
//var seriesOptionsPeerCount =  [...Array(inputList.length)].map(e => Array(2)) // empty array, length x 2. Need one pair per input.
// As we're loading the data asynchronously, we don't know what order it
// will arrive. So we keep a counter and create the chart when all the data is loaded. 
// We need 2 series per name in the list to either succeed or fail
//  seriesCounter = [], // if keeping track as individuals
//  seriesCounter = 0, // if keeping track by counting
 
var collectorChart;


Highcharts.setOptions({
    colors: ['#c40233','#2437c6' ],
    dateFormat: 'YYYY/mm/dd',
	useUTC: false
});

/**
 * Create the chart when all data is loaded
 * @returns {undefined}
 */
function createChart() {
  console.log("creating chart");
  collectorChart = new Highcharts.stockChart('container', {

    rangeSelector: {
      selected: 4 ,
      buttons: [{
            type: 'month',
            count: 1,
            text: '1m'
        }, {
            type: 'month',
            count: 3,
            text: '3m'
        }, {
            type: 'month',
            count: 6,
            text: '6m'
        },{
            type: 'year',
            count: 1,
            text: '1y'
        }, {
            type: 'all',
            text: 'All'
        }]
    },
    yAxis: {
     labels: {
            align: 'right',
//        formatter: function () {
//          return (this.value > 0 ? ' + ' : '') + this.value + '%';
       },
      title: {
            enabled: true,
            text: 'Peer count'
            },
      allowDecimals: false,
      plotLines: [{
        value: 0,
        width: 2,
        color: 'silver'
      }]
    },

    plotOptions: {
      series: {
//        compare: 'value',
        showInNavigator: true,
        lineWidth: 1.5,
        opacity: 0.8
      }
    },
    legend: {
        enabled: true,
        // floating:true,
        align: 'center',
        backgroundColor: 'rgba(245,245,245,0.8)',
//        backgroundColor: '#FF0',
//        borderColor: 'black',
//        borderWidth: 2,
       // layout: 'proximal',
       // verticalAlign: 'top',
       reversed: true,
       itemStyle: {
            fontFamily: 'Montserrat'
        }
//        y: 100,
//        shadow: true
    },

    tooltip: {
      pointFormat: '<span style="color:{series.color}">{series.name}</span>: <b>{point.y}</b><br/>',
      valueDecimals: 0,
      split: true
    },

    series: seriesOptionsPeerCount[0]
  });
}

function success(thisCall, key, ipv, data) {
   console.log("loaded")
   console.log(key + " ipv: " + ipv)
//    console.log("thisCall.url: " + thisCall.url)
//    console.log("data " + data);
 
 //   colNumber = ipv ==6 ? 0 : 1; // load data for ipv6 into col 0, otherwise ipv4 into col 1
//    console.log(colNumber);
    
//    seriesOptionsPeerCount[key][colNumber] = {
//                name: collectorList[key].label, 
//                data: data
//              }
    collectorList[key]["data_IPV"+ipv] = data;

    // we could add this value to the total here, instead of waiting until the end to sum
     // just two
    //collectorList[0]["data_IPV6"]  = sum collectorList[0]["data_IPV6"] +  merege collectorList[this one]["data_IPV6"] 
    //collectorList[0]["data_IPV6"]  = sum collectorList[0]["data_IPV6"] +  merege collectorList[this one]["data_IPV6"] 


// The first call for ipv6 work and produce a combined total array, IPV4 not working at all at the moment, potential errors adding each array twice as success is called during the ipv4 and ipv6 of each in the collector list.
    // collectorList[0]['data_IPV6'] = sumData(collectorList[0]['data_IPV6'], collectorList[key]['data_IPV6']) 
    // collectorList[0]['data_IPV4'] = sumData(collectorList[0]['data_IPV4'], collectorList[key]['data_IPV4'])

    // collectorList[0].data_IPV6.sort()
    // collectorList[0].data_IPV4.sort()


  if ( chartCreated === false  && collectorList[1]["data_IPV4"]!= undefined &&  collectorList[1]["data_IPV6"]!= undefined) { 

      //TO DO: store initial data differently so the seriesOptionsPeerCount[] is not needed.
          seriesOptionsPeerCount[0][0] = {
               name:  collectorList[1].label, 
               data:  collectorList[1]["data_IPV6"]
              }
          seriesOptionsPeerCount[0][1] = {
               name:  collectorList[1].label, 
               data:  collectorList[1]["data_IPV4"]
              }
      chartCreated = true;

      // check if all values have been loaded and total calculated
      createChart(); // draw chart if everything has now returned
  }
}

// the list action
$("#collectorListSelect").on('change', function(){
    console.log("redraw");
    var label = this.options[this.selectedIndex].text;  // collector name
    var key = this.options[this.selectedIndex].value; // collector ID
//    var selVal = $("#collectorList").val(); // selector value
    console.log("drawing " + label +" "+ key);
    
    data_IPV6 = collectorList[key]["data_IPV6"]
    data_IPV4 = collectorList[key]["data_IPV4"]
    console.log(data_IPV4)
    console.log(data_IPV6)
    
//    
//    if (seriesOptionsPeerCount[selVal]!=undefined){
        collectorChart.series[0].update({name:label+' IPV6'});
        collectorChart.series[0].setData(data_IPV6);
        collectorChart.series[1].update({name:label + ' IPV4'});
        collectorChart.series[1].setData(data_IPV4);
        collectorChart.redraw();
//    } else {
//        alert.log("Data for selected collector not available.")
//    }
    
    collectorChart.redraw();
  
    if(parent.exists){
        console.log("parent exists")
        // note "parent" sets off a CORS error on localhost, but works just fine hosted
        runLayerQuery(label) // trigger search on map
        document.getElementById("keyword").value = label; // set parent search value in search box
    } else {
        console.log("parent does not exist")
    }
});

// ** Load data ** //
function loadData(){
    // gets the data associated with each collector that has been identified
    $.each(collectorList, function(key, value){
    //    listitems += '<option value=' + key + '>' + value.label + '</option>';
    //    console.log(value.name )
    //});


    // If pulling in all from a different location than the rest
//             // build URL strings
//             if (key == "0"){
//                 // note: "ALL" is not currently written to NSRC server, so we are using an old file that IGL is hosting
//                 var ipv4Str = datapathIGL + '/collectors/collector_all_ipv4_peer_count-c.json';
//                 var ipv6Str = datapathIGL + '/collectors/collector_all_ipv6_peer_count-c.json';
//             } else {     
//                 var ipv4Str = datapathNSRC + '/collector_'+key+'_ipv4_peer_count-c.json';
//                 var ipv6Str = datapathNSRC + '/collector_'+key+'_ipv6_peer_count-c.json';
// //                var ipv4Str = datapathIGL + '/collectors/collector_'+key+'_ipv4_peer_count-c.json';
// //                var ipv6Str = datapathIGL + '/collectors/collector_'+key+'_ipv6_peer_count-c.json';
//             }


        // just pull in URLs> 0
            // build URL strings
            if (key == "0"){
                return; // breaks out of the $.each
            } else {     
                var ipv4Str = datapathNSRC + '/collector_'+key+'_ipv4_peer_count-c.json';
                var ipv6Str = datapathNSRC + '/collector_'+key+'_ipv6_peer_count-c.json';
                // console.log(this)
//                var ipv4Str = datapathIGL + '/collectors/collector_'+key+'_ipv4_peer_count-c.json';
//                var ipv6Str = datapathIGL + '/collectors/collector_'+key+'_ipv6_peer_count-c.json';
            }

            // gets data from URL strings:
                //  Highcharts.getJSON(ipv6Str,success); // note" replace getJSON with ajax to allow error handling
                $.ajax({
                    url: ipv6Str,
                    type: "GET",
    //                'Content-Type': 'text/plain',
                    dataType: "json",
                    keyValue: key,
                    //data : {username : "demo"},
                    success: function (data) {
                           success(this,key,6,data); //this request details, JSON data key, IPV, ajax response data
                        //    var name = 'array'+key+'_ipv6'
                        //    arrayContainerIPV6[name] = data
                       },
                    error:function(error){
                        console.log("Data for collector " + key +" IPV6 not available.")
    //                    console.error(error);
                    },
                    cache: false
                });

                // Highcharts.getJSON(ipv4Str,success); // note" replace getJSON with ajax to allow error handling
                 $.ajax({
                    url: ipv4Str,
                    type: "GET",
    //                'Content-Type': 'text/plain',
                    dataType: "json",
                    //data : {username : "demo"},
                    success: function (data) {
                           success(this,key,4,data); //this request details, JSON data key, IPV, ajax response data
                        //    var name = 'array'+key+'_ipv4'
                        //    arrayContainerIPV4[name] = data
                       },
                    error:function(error){
                        console.log("Data for collector " + key +" IPV4 not available.")
    //                    console.error(error);
                    },
                    cache: false
                });
        });

        console.log('here')
}

//Script info select button
function selectInfo(){
    var min = collectorChart.xAxis[0].getExtremes().min;
    var max = collectorChart.xAxis[0].getExtremes().max;
    
    var listItem = document.getElementById("collectorListSelect");
    var textListItem = listItem.options[listItem.selectedIndex].text;
    alert(Highcharts.dateFormat('%d-%m-%Y',min) +' to '+  Highcharts.dateFormat('%d-%m-%Y',max)+ '\xa0'+ textListItem);
}

// ---------------------------------- Curent working version with IPV6 ----------------------------------
// function sumData(array1, array2){
//     console.log("this is where we sum the data")
//     console.log('array1', array1)
//     console.log('array2', array2)
//     // just two
//     //collectorList[0]["data_IPV6"]  = merege collectorList[40]["data_IPV6"] +  merege collectorList[40]["data_IPV6"] 
//     // loop through all
//     // just two
//     //collectorList[0]["data_IPV6"]  = merege  foreach collectorList[i]["data_IPV6"] +  merege collectorList[i]["data_IPV6"] 
//     //collectorList[0]["data_IPV4"]  = merege  foreach collectorList[i]["data_IPV4"] +  merege collectorList[i]["data_IPV4"] 
//     var totalArray = [].concat(array1, array2)
//     // loop over totalArray
//     for (var i = 0; i < totalArray.length; i++) {
//         // current obj we are processing -> single array [value, letter]
//         var currObj = totalArray[i];
//         // console.log('currObj in sumdata',currObj)
//         // now loop over remaining items of totalArray
//         for (var j = i+1; j < totalArray.length; j++) {
//             // if there is another object further down bigArray with same letter value as currObj
//             if (currObj[0] === totalArray[j][0]) {
//                 // check values of other arrays in bigArray
//                 var value = totalArray[j][1];
//                 // console.log('idx =', totalArray[j] , 'currObj =',currObj)
//                 // otherwise add its price value to currObj's value, get rid of duplicate array with the same letter value
//                 currObj[1] += value;
//                 totalArray.splice(j, 1);
//             }
//         }
//     }
//     return totalArray.sort()
// }


// ---------------------------------- WORK IN PROGRESS ----------------------------------
var totalArrayIPV6 = []
function sumData(arrayList){
    console.log("this is where we sum the data")
    // just two
    //collectorList[0]["data_IPV6"]  = merege collectorList[40]["data_IPV6"] +  merege collectorList[40]["data_IPV6"] 
    // loop through all
    // just two
    //collectorList[0]["data_IPV6"]  = merege  foreach collectorList[i]["data_IPV6"] +  merege collectorList[i]["data_IPV6"] 
    //collectorList[0]["data_IPV4"]  = merege  foreach collectorList[i]["data_IPV4"] +  merege collectorList[i]["data_IPV4"] 
    // var totalArrayIPV6 = []

    for(var i=0; i<Object.keys(collectorList).length; i++){
        try{
            console.log(collectorList[i].data_IPV6)
            totalArrayIPV6.concat(collectorList[i].data_IPV6)
        }
        catch (error){
            console.log('no data!')
        }
        // console.log(collectorList[i])
        // totalArrayIPV6.concat(collectorList[i].data_IPV6)
    }
    console.log(totalArrayIPV6)


    // loop over totalArray
    // for (var i = 0; i < totalArray.length; i++) {
    //     // current obj we are processing -> single array [value, letter]
    //     var currObj = totalArray[i];
    //     // console.log('currObj in sumdata',currObj)
    //     // now loop over remaining items of totalArray
    //     for (var j = i+1; j < totalArray.length; j++) {
    //         // if there is another object further down bigArray with same letter value as currObj
    //         if (currObj[0] === totalArray[j][0]) {
    //             // check values of other arrays in bigArray
    //             var value = totalArray[j][1];
    //             // console.log('idx =', totalArray[j] , 'currObj =',currObj)
    //             // otherwise add its price value to currObj's value, get rid of duplicate array with the same letter value
    //             currObj[1] += value;
    //             totalArray.splice(j, 1);
    //         }
    //     }
    // }
    // return totalArray.sort()
}