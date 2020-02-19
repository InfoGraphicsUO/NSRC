// **  Adapted from  https://www.highcharts.com/stock/demo/compare **//

const inputList = ["ALL","1","2","3","4"];
var urls = ["all","1","2","3","4"]; // url list regec. need one per input

var seriesOptions =  [...Array(inputList.length)].map(e => Array(2)), // empty array 3x2. Need one pair per input.
  seriesCounter = [],
  names = [...Array(inputList.length)].map(e => Array(2)); // empty array 3x2. Need one pair per input.

var collcterChart;

// make names lists
//  EG
//names[0] = ['COLLECTOR_ALL_IPV6_PEER_COUNT','COLLECTOR_ALL_IPV4_PEER_COUNT'];
//names[1] = ['COLLECTOR_1_IPV6_PEER_COUNT','COLLECTOR_1_IPV4_PEER_COUNT'];
//names[2] = ['COLLECTOR_2_IPV6_PEER_COUNT','COLLECTOR_2_IPV4_PEER_COUNT'];
for (var i = 0; i < inputList.length; i++) {
//    console.log(inputList[i]);
    var str = ""; // start with an empty string
    names[i][0] = str.concat('COLLECTOR_',inputList[i],'_IPV6_PEER_COUNT');
    names[i][1] = str.concat('COLLECTOR_',inputList[i],'_IPV4_PEER_COUNT');
}

// make url lists regex
// EG 
//  "/(collector_all_ipv6_peer_count|collector_all_ipv4_peer_count)/"
for (var i = 0; i < inputList.length; i++) {
   //console.log(inputList[i]);
   var str = ""; // start with an empty string
   var newString = str.concat('collector_',inputList[i].toLowerCase(),'_ipv6_peer_count|collector_',inputList[i].toLowerCase(),'_ipv4_peer_count');
   urls[i] = newString;
//   console.log(urls[i]);
}

// set series counters at 0
for (var i = 0; i < names.length; i++) {
    seriesCounter[i] = 0;
}


Highcharts.setOptions({
//    colors: ['#C3ACBA', '#866178', '#bbb794', '#6f6b47', '#8AC9C1', '#3b7f77', '#EFD492', '#d9a320', '#F9CCA8', '#ef7819', '#777'],
    dateFormat: 'YYYY/mm/dd',
	useUTC: false
});

/**
 * Create the chart when all data is loaded
 * @returns {undefined}
 */
function createChart() {
  console.log("creating chart");
  collcterChart = new Highcharts.stockChart('container', {

    rangeSelector: {
      selected: 4
    },

    yAxis: {
//      labels: {
//        formatter: function () {
//          return (this.value > 0 ? ' + ' : '') + this.value + '%';
//        }
//      },
      plotLines: [{
        value: 0,
        width: 2,
        color: 'silver'
      }]
    },

    plotOptions: {
      series: {
//        compare: 'value',
        showInNavigator: true
      }
    },
    legend: {
        enabled: true,
        align: 'right',
        backgroundColor: 'rgba(245,245,245,1)',
//        backgroundColor: '#FF0',
//        borderColor: 'black',
//        borderWidth: 2,
       layout: 'vertical',
       verticalAlign: 'middle'
//        y: 100,
//        shadow: true
    },

    tooltip: {
      pointFormat: '<span style="color:{series.color}">{series.name}</span>: <b>{point.y}</b><br/>',
      valueDecimals: 0,
      split: true
    },

    series: seriesOptions[0]
  });
}

function success(data) {
//  console.log("loaded")
    
    // check each series
    for (var i = 0; i < urls.length; i++) {
         console.log("this url is " + this.url);
         //console.log(urls[i]);
        
          thisRegEx = new RegExp(urls[i])
          console.log(thisRegEx);

//          var name = this.url.match(/(collector\_all\_ipv6\_peer\_count|collector\_all\_ipv4\_peer\_count)/)[0].toUpperCase();
          var match = this.url.match(thisRegEx)
          console.log(match);
        
          if (match == null) continue; // no match move on
        
          var name = match[0].toUpperCase();
          console.log("name: " + name);
          var j = names[i].indexOf(name);
          console.log(j);
        
          var label =  name.replace(/\_/g, ' ') // remove the underscores from the series name  (g for global to replace all) 
          console.log(label);

          seriesOptions[i][j] = {
            name: label, 
            data: data

            }

          // As we're loading the data asynchronously, we don't know what order it
          // will arrive. So we keep a counter and create the chart when all the data is loaded.
          seriesCounter[i] += 1;
          console.log(seriesCounter[i])

          if (seriesCounter[0] === names[i].length) {
            createChart();
          }

          if (name) break; // if we found a match, stop looking
        }
}

function success1(data) {
//  console.log("loaded")
  var name = this.url.match(/(collector_1_ipv6_peer_count|collector_1_ipv4_peer_count)/)[0].toUpperCase();
  var label = name.replace(/\_/g, ' ') // remove the underscores from the series name  (g for global to replace all)
  var i = names1.indexOf(name);
  seriesOptions1[i] = {
    name: label,
    data: data
  };
    
  console.log("i:"+i)
  console.log(seriesOptions1[i]["name"])

  // As we're loading the data asynchronously, we don't know what order it
  // will arrive. So we keep a counter and create the chart when all the data is loaded.
  seriesCounter1 += 1;
  console.log(seriesCounter1)

//  if (seriesCounter === namesAll.length) {
//    createChart();
//  }
}


console.log("hi");
// the list action
$("#list").on('change', function(){
    console.log("redraw");
    //alert('f')
    var selVal = $("#list").val();
//    if(selVal == "0" || selVal == '')
//    {
        collcterChart.series[0].update({name:seriesOptions[selVal][0]["name"]});
        collcterChart.series[0].setData(seriesOptions[selVal][0]["data"]);
        collcterChart.series[1].update({name:seriesOptions[selVal][1]["name"]});
        collcterChart.series[1].setData(seriesOptions[selVal][1]["data"]);
        collcterChart.redraw();
//}
    collcterChart.redraw();
    console.log("redraw");
});

// ** Load data ** //
//console.log("1!")
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_all_ipv6_peer_count-c.json',
  success
);
//
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_all_ipv4_peer_count-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_1_ipv6_peer_count-c.json',
  success
);

Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_1_ipv4_peer_count-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_2_ipv6_peer_count-c.json',
  success
);

Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_2_ipv4_peer_count-c.json',
  success
);

Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_3_ipv6_peer_count-c.json',
  success
);

Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_3_ipv4_peer_count-c.json',
  success
);


Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_4_ipv6_peer_count-c.json',
  success
);

Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collectors/collector_4_ipv4_peer_count-c.json',
  success
);



