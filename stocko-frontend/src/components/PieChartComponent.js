import { Card, CardContent, CardHeader} from "@mui/material";//import necessary material UI components
import { useEffect, useState } from "react";//need to import these from the react library to deal with page-rendering
import { Colors } from "../styles/colors";//need colors for styling
import {jwtDecode} from "jwt-decode";//need the JWT library to access the Access TOken stored in the Local storage and decode it to get the user details
import Chart from "react-apexcharts";//need React-apex chart component for the Pie-chart
import { getInvestmentIndustrySpread } from "./Api";//function to make API call to back-end and get the Industry spread of investments
import React from "react";
export default function PieChartComponent() {
  const token = localStorage.getItem("accessToken"); 
  const email = jwtDecode(token).name;
  //below is a basic stylign template for a piechart
  
  const colorsArray = ["#FF5733", "#33FF57",     "#3357FF",     "#FF33A8",     "#A833FF",     "#33FFF5",     "#F5FF33",     "#FF8C33",     "#8C33FF",     "#33FF8C",   ];
  
  const template={
		series:  [44, 55, 13, 43],

		options: {
      fill: {
        colors:["#FF5733", "#33FF57",     "#3357FF",     "#FF33A8", ]
      },
      stroke: {
        show: false,
      },
      plotOptions: {
        expandOnClick: false
      },
			labels: ['B', 'E', 'R', 'A'],
      legend: {
        position: 'top',
        markers: {
          shape: 'square',
        },
        labels: {
          colors: "#FFFFFF", // Set all labels to green
        },
      },
			responsive: [
				{
					options: {
						legend: {
							position: 'top',
              markers: {
                shape: 'square'
              },
              labels: {
                colors: "#33FF57", // Set all labels to white
              },
						},
					},
				},
			],
		},
	}
  //to start with the pie-chart will render dummy data until the data for the Actual industry spead of the investments returns from the back-end
	const [pieChartData, setPieChartData] = useState(
    {
		series: [44, 55, 13, 43],

		options: {
      fill: {
        colors: [Colors.bit,Colors.eth,Colors.rip,Colors.bla]
      },
      stroke: {
        show: false,
      },
      plotOptions: {
        expandOnClick: false
      },
			labels: ['B', 'E', 'R', 'A'],
			responsive: [
				{
					options: {
						legend: {
							position: 'top',
              markers: {
                shape: 'square'
              }
						},
					},
				},
			],
		},
	}
);
//This function is called everytime the page re-loads or when it is initially loaded and it will make an API request to teh backend to get the spread of investments of the User then 
//update the pie-chart template with this new data so that it can be rendered
  const RefreshPieChart=async()=>{
    
    const {spread}=await getInvestmentIndustrySpread(email)
    var count=1
    template.series=[]
    template.options.labels=[]
    // template.options.colors=[]
    var arr=[]
    await spread.forEach(element => {
      count+=1
      template.series.push(element.IndustryCount)  
      template.options.labels.push(element.Industry)
    });
    template.options.colors=[]
    arr=colorsArray.slice(0,count+1)
    template.options.colors.push(...arr)
    template.options.fill.colors=[]
    template.options.fill.colors.push(...arr)
    setPieChartData(template)
    console.log(pieChartData,"helo")
  }

  useEffect(()=>{
    RefreshPieChart();
},[]);
//below is the actual layout of the PieChart Component
    return (
      <Card raised sx={{height: "530px"}}>
        <CardHeader
          sx={{ p: 4 }}
          title={"Pie"}
        />

        <CardContent
          sx={{
            p: 0,
            "&.MuiCardContent-root": {
              paddingBottom: 0,
            },
          }}
        >
          <Chart
            options={pieChartData.options}
            series={pieChartData.series}
            height="420"
            type="donut"
          />
        </CardContent>
      </Card>
    );
}