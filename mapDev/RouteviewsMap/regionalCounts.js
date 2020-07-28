var seriesOptions = [],
  seriesCounter = 0,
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

function success(data) {
//  console.log("loaded")
    var name = this.url.match(/(afrinicv4|afrinicv6|apnicv4|apnicv6|arinv4|arinv6|lacnicv4|lacnicv6|ripev4|ripev6|other)/)[0].toUpperCase();
  var i = names.indexOf(name);
  seriesOptions[i] = {
    name: name,
    data: data
  };

//  console.log(name)

  // As we're loading the data asynchronously, we don't know what order it
  // will arrive. So we keep a counter and create the chart when all the data is loaded.
  seriesCounter += 1;
//  console.log(seriesCounter)

  if (seriesCounter === names.length) {
    createChart();
  }
}

//console.log("1!")
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/afrinicv4-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/afrinicv6-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/apnicv4-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/apnicv6-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/arinv4-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/arinv6-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/ripev4-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/ripev6-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/lacnicv4-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/lacnicv6-c.json',
  success
);
Highcharts.getJSON(
  'https://pages.uoregon.edu/infographics/dev/NSRC/RouteviewsMap/data/other-c.json',
  success
);
