//This file defines all the functions 
//to make API requests to both the NodeJS and Python Flask backend server
import axios from 'axios';//axios library required to make API calls 

 

const signin=async(user)=>{
    const result= await axios.post('/auth/signin',user);
    return result;
    
}
const signup=async(user)=>{
    const result= await axios.post('/auth/signup',user);
    return result;
    
}
const hasSigned=async()=>{
    const accessToken=localStorage.getItem('accessToken')
    const result= await axios.get('/auth/hassigned',{
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },});
        //to check if a user has signed in the Access Token must be sent via the auth header to the backend 
    
    return result;
}

const generateNewToken=async()=>{
    const result= await axios.post('/token');
    
    
    return result.data;

}
const getTodayPrediction =async(dataToSend)=>{
    const result =await axios.post('/predict',dataToSend)
    return result.data;
}
const getSearchResults=async(Symbol)=>{
    const dataToSend={Symbol}
    const result= await axios.post('/search',dataToSend)
    console.log(result.data)
    return result.data;
}
const getLiveStockData=async(Symbol)=>{
    const result= await axios.post('/live',Symbol)
     console.log(result.data)
    return result.data.data;
}

const makeInvestment=async(dataToSend)=>{
    const result= await axios.post('/purchase',dataToSend)
   
    return result.data;
}
const getInvestments=async(dataToSend)=>{
    const result=await axios.post('/investments',dataToSend);
    console.log(result.data);
    return result.data;
}


const getCompanyData=async(req)=>{
    const result=await axios.post('/dashboard',req)
    return result.data.data
}
const getGraphData=async(req)=>{
    const result=await axios.post('/graph',req)
    return result.data.data
}
const getCompanySymbols=async()=>{
    const result=await axios.get("/symbols")
    return result.data.data
}
const getInvestmentIndustrySpread=async(email)=>{
    const result=await axios.post("/piechart",{email})
    return result.data
}
const getStockNewsSentiment=async(dataToSend)=>{
  const result=await axios.post("/sentiment",dataToSend)
  return result.data.data
}

///PYTHON SERVER/////////////
const getRecommendations=async(Email)=>{
    try {
        const response = await fetch('http://127.0.0.1:5000/recommend', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: Email }),
        });
        const data = await response.json();
        console.log(data);  
        return data;
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      }
      
}
const test=async()=>{
    try{
        const response = await fetch('http://127.0.0.1:5000/test', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: 'o' }),
          });
          const data = await response.json();
          console.log(data);  
          return data;
        } catch (error) {
          console.error('Error fetching recommendations:', error);
        }
}
const getSpecialIndicators=async(dataToSend)=>{
    try{
        const response=await fetch('http://127.0.0.1:5000/SpecialIndicator', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(dataToSend),
          });
        const data = await response.json();
        return data;
        } catch (error) {
          console.error('Error fetching recommendations:', error);
        }
   
}
const ReTrainRecommendationModel=async()=>{
  try{
      const response=await fetch('http://127.0.0.1:5000/train', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          
        });
      
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      }
 
}
export{
    signin,
    signup,
    hasSigned,
    
    generateNewToken,
    getTodayPrediction,
    getSearchResults,
    getLiveStockData,
    makeInvestment,
    getInvestments,
    getCompanyData,
    getGraphData,
    getCompanySymbols,
    getRecommendations,
    test,
    getInvestmentIndustrySpread,
    getSpecialIndicators,
    getStockNewsSentiment,
    ReTrainRecommendationModel
}