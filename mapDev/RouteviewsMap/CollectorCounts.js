var seriesOptions = [],
  seriesCounter = 0,
  namesAll = ['COLLECTOR_ALL_IPV6_PEER_COUNT','COLLECTOR_ALL_IPV4_PEER_COUNT'],
  seriesOptions1 = [],
  seriesCounter1 = 0,
  names1 = ['COLLECTOR_1_IPV6_PEER_COUNT','COLLECTOR_1_IPV4_PEER_COUNT'];

var collcterChart;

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
//        backgroundColor: '#FCFFC5',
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

    series: seriesOptions
  });
}

function success(data) {
//  console.log("loaded")
  var name = this.url.match(/(collector_all_ipv6_peer_count|collector_all_ipv4_peer_count)/)[0].toUpperCase();
  var label =  name.replace(/\_/g, ' ') // remove the underscores from the series name  
  var i = namesAll.indexOf(name);
  seriesOptions[i] = {
    name: label, 
    data: data
  };
    
  console.log(label)

  // As we're loading the data asynchronously, we don't know what order it
  // will arrive. So we keep a counter and create the chart when all the data is loaded.
  seriesCounter += 1;
  console.log(seriesCounter)

  if (seriesCounter === namesAll.length) {
    createChart();
  }
}

function success2(data) {
//  console.log("loaded")
  var name = this.url.match(/(collector_1_ipv6_peer_count|collector_1_ipv4_peer_count)/)[0].toUpperCase();
  var label = name.replace(/\_/g, ' ') // remove the underscores from the series name  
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
    if(selVal == "0" || selVal == '')
    {
        collcterChart.series[0].update({name:seriesOptions[0]["name"]});
        collcterChart.series[0].setData(seriesOptions[0]["data"]);
        collcterChart.series[1].update({name:seriesOptions[1]["name"]});
        collcterChart.series[1].setData(seriesOptions[1]["data"]);
        collcterChart.redraw();
    }
    else if(selVal == "1")
    {
        collcterChart.series[0].update({name:seriesOptions1[0]["name"]});
        collcterChart.series[0].setData(seriesOptions1[0]["data"]);
        collcterChart.series[1].update({name:seriesOptions1[1]["name"]});
        collcterChart.series[1].setData(seriesOptions1[1]["data"]);
        collcterChart.redraw();
    }
    collcterChart.redraw();
    console.log("redraw");
});

// ** Load data ** //
//console.log("1!")
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collector_all_ipv6_peer_count-c.json',
  success
);

Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collector_all_ipv4_peer_count-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collector_1_ipv6_peer_count-c.json',
  success2
);

Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/collector_1_ipv4_peer_count-c.json',
  success2
);

//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/apnicv6-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/arinv4-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/arinv6-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/ripev4-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/ripev6-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/lacnicv4-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/lacnicv6-c.json',
//  success
//);
//Highcharts.getJSON(
//  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/other-c.json',
//  success
//);
