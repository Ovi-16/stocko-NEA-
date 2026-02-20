export const MainChartOptions = (data,additionalData, bg, theme) => ({
    
    options: {
        series: [{
          name: 'Stock Adj Close price',
          data: data
        },
        {
          name: 'prediction',  // Name for the additional line graph
          data: additionalData // Data for the additional line graph
        }
      ],
        chart: {
            dropShadow: {
                enabled: true,
                color: theme === 'dark' ? bg : '#000',
                top: 4,
                left: 4,
                blur: 10,
                opacity: 0.5,
            },
            parentHeightOffset: 0,
          
          id: "basic-line",
          background: theme === 'dark' ? '#222831' : bg,
          
          type: 'area',
          stacked: false,
          height: 350,
          zoom: {
            type: 'x',
            enabled: true,
            autoScaleYaxis: true
          },
          toolbar: {
            autoSelected: 'zoom'
          }
        },
        grid: {
            show: true,
          },
        stroke: {
            
            colors: [theme === 'dark' ? bg : "#fff",'#FF4560']

          },
          // colors: [theme === 'dark' ? bg : "#fff",'#FF4560'],

        dataLabels: {
          enabled: false
        },
        markers: {
          size: 0,
        },
        title: {
          text: 'Stock Price Movement',
          align: 'left'
        },
        // fill: {
        //   type: 'gradient',
        //   gradient: {
        //     shadeIntensity: 1,
        //     inverseColors: false,
        //     opacityFrom: 0.5,
        //     opacityTo: 0,
        //     stops: [0, 90, 100]
        //   },
        // },
        yaxis: {
          labels: {
            style: {
                colors: '#fff'
            },
            show:true,
            formatter: function (val) {
              return val.toFixed(0);
            },
          },
          title: {
            text: 'Price'
          },
        },
        xaxis: {
          type: 'datetime',
          labels: {
            show: true,
            style: {
                colors: '#fff'
            }
          },
          axisBorder: {
            show: true,
          },
          axisTicks: {
            show: true,
          },
        },
        tooltip: {
          shared: false,
          y: {
            formatter: function (val) {
              return val.toFixed(0);
            }
          },
          marker: {
            show: true, // Show markers in the tooltip
          },
          style: {
            fontSize: '12px', // Customize tooltip font size
            fontFamily: 'Inconsolata, sans-serif', // Customize tooltip font family
          },
          theme: theme, 
        }
      },
    });