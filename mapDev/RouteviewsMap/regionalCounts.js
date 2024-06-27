var seriesOptions = [],
  seriesCounter = 0,   // As we're loading the data asynchronously, we don't know what order it
  // will arrive. So we keep a counter and create the chart when all the data is loaded.
  names = ['AFRINICV4','AFRINICV6','APNICV4','APNICV6','ARINV4','ARINV6','LACNICV4','LACNICV6','RIPEV4','RIPEV6','OTHER'];

Highcharts.setOptions({
    colors: ['#C3ACBA', '#866178', '#bbb794', '#6f6b47', '#8AC9C1', '#3b7f77', '#EFD492', '#d9a320', '#F9CCA8', '#ef7819', '#777'],
    dateFormat: 'YYYY/mm/dd',
	useUTC: false
});

/**
 * Create the chart when all data is loaded
 * @returns {undefined}
 */
function createChart() {
  console.log("creating chart")
  Highcharts.stockChart('container', {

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
//      labels: {
//        formatter: function () {
//          return (this.value > 0 ? ' + ' : '') + this.value + '%';
//        }
//      },
      title: {
            enabled: true,
            text: 'Peer count'
            },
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
       verticalAlign: 'middle',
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

    series: seriesOptions
  });
}

console.log('regionsData', regionsData)  // "regionsData" loaded from data/regionsArray.json 

function success(data) {
  var name = this.url.match(/(afrinicv4|afrinicv6|apnicv4|apnicv6|arinv4|arinv6|lacnicv4|lacnicv6|ripev4|ripev6|other)/)[0].toUpperCase();
  var i = names.indexOf(name);
  console.log(data, name, i)

  seriesOptions[i] = {
    name: name,
    // data: data
    data: regionsData[name] // "regionsData" loaded from data/regionsArray.json 
  };  

  seriesCounter += 1;

  if (seriesCounter === names.length) {
    createChart();
  }
}


// Getting region data from a server

// path for data. path is relative if on pages (""), path is absolute for dev ()
var devPath = "";
if (window.location.href.includes("mapDev")|| window.location.href.includes("/dev/")){ devPath = "https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/"} // absolute path to data on dev server
else { devPath = "https://pages.uoregon.edu/infographics/NSRC/RouteviewsMap/"} // absolute path to data on production server

console.log (window.location.href)

var datapathIGL = "https://pages.uoregon.edu/infographics/NSRC/RouteviewsMap/data"

// load graph data onto chart.
for(var i=0; i < 11; i++) {
      Highcharts.getJSON(
        // e.g. datapathIGL+'data/afrinicv4-c.json'
        // e.g. 'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/afrinicv4-c.json'
        datapathIGL+'/' + names[i].toLowerCase() + '-c.json',
        success
      );
};
