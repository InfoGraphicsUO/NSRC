// **  Adapted from  https://www.highcharts.com/stock/demo/compare **//
var chartCreated = false;
var numCollectors = $("#collectorList option").length + 1 // +1 because we know ID 31 is missing

//inputList = ["ALL","1","2","3","4",..."33"];
var inputList = Array.from(Array(numCollectors).keys()).map(String);
inputList[0] = "ALL";

//fileNames = ["all","1","2","3","4",..."10"];
var fileNames = inputList.slice(); // url list (a copy of the inputlist, but with lowercase) regex needs one per input
fileNames[0] = "all";

var seriesOptionsPeerCount =  [...Array(inputList.length)].map(e => Array(2)), // empty array, length x 2. Need one pair per input.
// As we're loading the data asynchronously, we don't know what order it
// will arrive. So we keep a counter and create the chart when all the data is loaded. 
// We need 2 series per name in the list to either succeed or fail
//  seriesCounter = [], // if keeping track as individuals
  seriesCounter = 0, // if keeping track by counting
  names = [...Array(inputList.length)].map(e => Array(3)); // empty array, length x 3. Need one pair per input.

var collectorChart;

// make names lists
//  EG
//names[0] = ['COLLECTOR_ALL_IPV6_PEER_COUNT','COLLECTOR_ALL_IPV4_PEER_COUNT'];
//names[1] = ['COLLECTOR_1_IPV6_PEER_COUNT','COLLECTOR_1_IPV4_PEER_COUNT'];
//names[2] = ['COLLECTOR_2_IPV6_PEER_COUNT','COLLECTOR_2_IPV4_PEER_COUNT'];
for (var i = 0; i < inputList.length; i++) {
//    console.log(inputList[i]);
    var str = ""; // start with an empty string
    names[i][0] = str.concat('COLLECTOR_',inputList[i],'_IPV6_PEER_COUNT');  // 0 is IPV6
    names[i][1] = str.concat('COLLECTOR_',inputList[i],'_IPV4_PEER_COUNT'); // 1 is  IPV4
}

// make url lists regex
// EG 
//  "/(collector_all_ipv6_peer_count|collector_all_ipv4_peer_count)/"
for (var i = 0; i < inputList.length; i++) {
   //console.log(inputList[i]);
   var str = ""; // start with an empty string
   var newString = str.concat('collector_',inputList[i].toLowerCase(),'_ipv6_peer_count|collector_',inputList[i].toLowerCase(),'_ipv4_peer_count');
   fileNames[i] = newString;
//   console.log(fileNames[i]);
}

//// set series counters at 0, if keeping track as individuals
//for (var i = 0; i < names.length; i++) {
//    seriesCounter[i] = 0;
//}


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

function success(data) {
    console.log("loaded")
    
    // check each series to find which we just returned
    for (var i = 0; i < fileNames.length; i++) {
         console.log("this url is " + this.url);
         //console.log(fileNames[i]);
        
         thisRegEx = new RegExp(fileNames[i]) // e.g. /collector_2_ipv6_peer_count|collector_2_ipv4_peer_count/
         //console.log(thisRegEx);

          //var name = this.url.match(/(collector\_all\_ipv6\_peer\_count|collector\_all\_ipv4\_peer\_count)/)[0].toUpperCase();
          var match = this.url.match(thisRegEx)
          //console.log(match);
        
          if (match == null){
              continue; // no match move on
          } else {
        
          
              var matchValue = match[0].toUpperCase(); 
              console.log("matchValue: " + matchValue);
              console.log("collectorNumber: " + i )

              var colNumber = names[i].indexOf(matchValue); // col 0 for ipv6 and col 1 for ipv4
    //          console.log(colNumber);
              var collectorName = $("#collectorList")[0].options[i].text  // get names from the selector
              console.log("collectorName: " + collectorName )

              // to just label by collector name
              var label = collectorName;

    //          // to label by collector name and number
    //          var label =  matchValue.replace(/\_/g, ' ') // remove the underscores from the series name  (g for global to replace all) 
    //          label = label.replace(/\PEER COUNT/g, '') // shorten the label (remove "PEER COUNT")
    //          label = label.replace(/\COLLECTOR ALL/g, 'ALL COLLECTORS') // shorten the label (remove "PEER COUNT")
    //          label = colName + " " + label; // prepend the name from the selector


    //          console.log(label);
              seriesOptionsPeerCount[i][colNumber] = {
                name: label, 
                data: data

              }

              // Track successfully returned data
              seriesCounter += 1;
    //          console.log(seriesCounter[i])

              if (seriesCounter/2 >= names.length-1  && chartCreated === false) {
                  createChart(); // draw chart if everything has now returned
                  chartCreated = true;
              }

              break; // if we found a match, stop looping
          }
        }
}

//function success1(data) {
////  console.log("loaded")
//  var name = this.url.match(/(collector_1_ipv6_peer_count|collector_1_ipv4_peer_count)/)[0].toUpperCase();
//  var label = name.replace(/\_/g, ' ') // remove the underscores from the series name  (g for global to replace all)
//  var i = names1.indexOf(name);
//  seriesOptions1[i] = {
//    name: label,
//    data: data
//  };
//    
////  console.log("i:"+i)
////  console.log(seriesOptions1[i]["name"])
//
//  // As we're loading the data asynchronously, we don't know what order it
//  // will arrive. So we keep a counter and create the chart when all the data is loaded.
//  seriesCounter1 += 1;
////  console.log(seriesCounter1)
//
////  if (seriesCounter === namesAll.length) {
////    createChart();
////  }
//}


// the list action
$("#collectorList").on('change', function(){
    console.log("redraw");
    var selText = this.options[this.selectedIndex].text;  // collector name
    var selVal = this.options[this.selectedIndex].value; // collector ID
//    var selVal = $("#collectorList").val(); // selector value
    console.log("drawing " + selText +" "+ selVal);
    
    if (seriesOptionsPeerCount[selVal]!=undefined){
        collectorChart.series[0].update({name:seriesOptionsPeerCount[selVal][0]["name"]+' IPV6'});
        collectorChart.series[0].setData(seriesOptionsPeerCount[selVal][0]["data"]);
        collectorChart.series[1].update({name:seriesOptionsPeerCount[selVal][1]["name"] + ' IPV4'});
        collectorChart.series[1].setData(seriesOptionsPeerCount[selVal][1]["data"]);
        collectorChart.redraw();
    } else {
        alert.log("Data for selected collector not available.")
    }
    
    collectorChart.redraw();
    console.log(parent)
    
    // note "parent" sets off a CORS error on localhost, but works just fine hosted
    parent.runLayerQuery(selText) // trigger search on map
    parent.document.getElementById("keyword").value = selText; // set parent search value in search box
});

// ** Load data ** //
    for (var i = 0; i < inputList.length; i++) {
        
        // keep loading summary data (aka 'ALL')
        if (inputList[i] == "ALL"){
            var ipv4Str = 'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_'+inputList[i].toLowerCase()+'_ipv4_peer_count-c.json';
            var ipv6Str = 'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_'+inputList[i].toLowerCase()+'_ipv6_peer_count-c.json';
        } else {     
            var ipv4Str = 'https://archive.routeviews.org/mapdata/collector_'+inputList[i].toLowerCase()+'_ipv4_peer_count-c.json';
            var ipv6Str = 'https://archive.routeviews.org/mapdata/collector_'+inputList[i].toLowerCase()+'_ipv6_peer_count-c.json';
        }

            //  Highcharts.getJSON(ipv6Str,success); // note" replace getJSON with ajax to allow error handling
            $.ajax({
                url: ipv6Str,
                type: "GET",
//                'Content-Type': 'text/plain',
                dataType: "json",
                //data : {username : "demo"},
                success: success,
                error:function(error){
                    console.log("Data for collector not available.")
                    seriesCounter += 1; // keep track of how many didn't return successfully
                    if (seriesCounter/2 >= names.length-1  && chartCreated === false) {
                      createChart(); // draw chart if everything has now returned
                      chartCreated = true;
                    }
                    console.error(error);
                },
                cache: false
            });
            
            //             Highcharts.getJSON(ipv4Str,success); // note" replace getJSON with ajax to allow error handling
             $.ajax({
                url: ipv4Str,
                type: "GET",
//                'Content-Type': 'text/plain',
                dataType: "json",
                //data : {username : "demo"},
                success: success,
                error:function(error){
                    console.log("Data for collector not available.")
                    seriesCounter += 1; // keep track of how many didn't return successfully
                    if (seriesCounter/2 >= names.length-1  && chartCreated === false) {
                      createChart(); // draw chart if everything has now returned
                      chartCreated = true;
                    }
                    console.error(error);
                },
                cache: false
            });
        
    }
//Script info select button
function selectInfo(){
    var min = collectorChart.xAxis[0].getExtremes().min;
    var max = collectorChart.xAxis[0].getExtremes().max;
    
    var listItem = document.getElementById("collectorList");
    var textListItem = listItem.options[listItem.selectedIndex].text;
    alert(Highcharts.dateFormat('%d-%m-%Y',min) +' to '+  Highcharts.dateFormat('%d-%m-%Y',max)+ '\xa0'+ textListItem);
}