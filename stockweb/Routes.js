const express= require('express');//need express librray to configure routes

const  {signIn,signUp,authenticateToken,getNewAccessToken,
        signOut,predict,makePurchase,getInvestments,
        getCompaniesData,getGraphData,getLiveStockData,
    getAllCompanySymbols,getIndustrySpreadOfInvestments,getSentiment
    }=require('./Controller.js');//need the methods from the
    // Controller file which handle the processing when a request is made 
    // to the different routes in this file

const router=express.Router();
//define the routes
router.post('/auth/signin',signIn);
router.post('/auth/signup',signUp);
router.get('/auth/hassigned',authenticateToken);
router.delete('/auth/signout',signOut);
router.post('/token',getNewAccessToken);



router.post('/predict',predict);
router.post ("/dashboard",getCompaniesData);
router.post('/graph',getGraphData)
router.post('/live',getLiveStockData)
router.get('/symbols',getAllCompanySymbols)

router.post('/purchase',makePurchase)
router.post('/investments',getInvestments)
router.post('/piechart',getIndustrySpreadOfInvestments)
router.post('/sentiment',getSentiment)

module.exports=router;//export the routes