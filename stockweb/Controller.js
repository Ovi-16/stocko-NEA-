const bcrypt = require('bcrypt');//need bcrypt library to encrypt passwords
const jwt=require("jsonwebtoken");//need this library to work with json web tokens


const finnhub = require('finnhub');//finhub library for current stock prices

const {
    BaseSQL,
    tblBasicStockDataSQL,
    tblsp500CompaniesSQL,
    tblInvestmentsSQL,
    tblAccountsSQL,
    
    }=require("./db/dbSQLClass.js")
const tblBasicStockDataSQLModel=new tblBasicStockDataSQL();
const tblsp500CompaniesSQLModel=new tblsp500CompaniesSQL();
const tblInvestmentsSQLModel=new tblInvestmentsSQL();
const tblAccountsSQLModel=new tblAccountsSQL();

   
//purpose:to check if user does already exist in tblAccounts and if there pasword is correct they are given a new access and refresh token and sent a auth:true response back to the front-end
const signIn = async (req, res) => {
   
    const { email, password } = req.body;
    if (!email || !password) return res.json({ 'message': 'Email and password are required.',auth:false});
    // check for duplicate email in the db
    const foundUser =await tblAccountsSQLModel.findByEmail(email)
    if (!foundUser) return res.json({ message: 'Email or password is incorect',auth:false}); //user doesn't exist   
    try {
       
        const match = await bcrypt.compare(password, foundUser.Password);//check if password sent matches hashed password in db
        if (match)  {
            const user={name:email};
            const accessToken=await generateAccessToken(user);//generates access Token
            const refreshToken=await generateRefreshToken(user);//generates refresh Token
            
            const result=await tblAccountsSQLModel.updateRefreshToken(refreshToken,foundUser.User_ID);//update new refresh token in db
            
            return res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV==='production', sameSite: 'strict' }),
            res.status(200).json({message:'Login successful', auth: true, accessToken:accessToken});//send back cookie with refreshToken and json response with access token
        }
        else return res.json({ 'message': 'Username or password is incorrect', auth: false });//send json response auth:false
    } catch (err) {
        return res.json({ 'message': 'internal server error', auth: false});//send json response internal server error
    }
}

//purpose:to check if user doesn't already exist in tblAccounts and if not create a new user record and give the user a new access and refresh token and send a auth:true response back to the front-end
const signUp = async (req, res) => {
    const { email, password, name} = req.body;
    if (!email || !password||!name) return res.json({ 'message': 'Username and password are required.',auth:false});//check if all fields present 
    // check for duplicate emails in the db
    const duplicate =await tblAccountsSQLModel.findByEmail(email);
    if (duplicate) return res.json({ 'message': 'Username already exist.',auth:false}); //Conflict 
    try {
        
        const hashedPwd = await bcrypt.hash(password, 10);//hash password
        //create and store the new user
        const user={name:email}; 
        const accessToken=await generateAccessToken(user);//produce accesstoken
        const refreshToken=await generateRefreshToken(user);//produce refresh token
        const result = await tblAccountsSQLModel.create(`'${name}','${email}', '${hashedPwd}','${refreshToken}'`);//store new user in db
        return res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV==='production', sameSite: 'strict' }),
        res.status(201).json({ 'success': `New user ${email} created!`, auth: true,accessToken:accessToken,refreshToken:refreshToken});
        //send back refresh token in cookie adn send json response containing access token
    } catch (err) {
        return res.json({ 'message': 'internal server error', auth: false});//send json response internal server error 
    }
}

//purpose:to set refresh token in user record to null 
const signOut = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;//get refresh token from cookies
    
    const result=await tblAccountsSQLModel.deleteRefreshToken(refreshToken);//remove refresh token from table 
    
   
    return res.status(200).json({message:"User has been Signed out",auth:false});//send json response user has been signed out
}
//purpose:to check if the refresh token in user cookies is still valid and if so they are sent back a new accessToken
const getNewAccessToken = async (req,res) => {
    const refreshToken=req.cookies.refreshToken;//get refresh token from cookies
    if(refreshToken==null)return res.json({auth:false});//check if refresh token null if so send json response auth false
    
    const user=await tblAccountsSQLModel.findByRefreshToken(refreshToken);//get user record from db based refreshToken
    if(!user) return res.sendStatus(403)//check if user record exists in db if not send response with status code 403
    else{
        jwt.verify(refreshToken,process.env.REFRESH_TOKEN_SECRET,async(err,token)=>{//check if refresh token is authentic
            if(err) return res.json({auth:false});//if refresh token is not authentic send response with status code 403
            
            const newAccessToken=await generateAccessToken({name:token.name});//generate new accesss token
            res.status(200).json({accessToken:newAccessToken,auth:true});//send back in with a json response new access token
        })
    }
}
//purpose:to get latest stock prediction for a particular stock based on the Symbol they send via the request body
const predict = async (req,res) => {
    try{
        const {Symbol}=req.body//get symbol from request body JSON

        const prediction=await tblBasicStockDataSQLModel.findlateststockpredictionbysymbol(Symbol)//get stock price prediction for today from db
        
        return res.status(200).json({ prediction }); //send back prediction via JSON body with status code 200
    } catch(error){
        
        return res.status(500).json({ error: "Failed to get prediction"});//if any error has occured send error back to front-end
    }
    
    
}
//purpose:Inserts a new record in tblInvestments representing the new investment that a user has made however 
//if the user has already invested in that company and makes an additional investment the existing record itself is updated
const makePurchase = async(req,res) =>{
    try{
        const {Stock,QuantityOfShares,ValueofInvestment,email}=req.body;//get the folowing fields from the request body

        const result=await tblInvestmentsSQLModel.findInvestment(Stock,email);//check if a investment record for that user and for that particular stock already exists in db 

        
        if (result.length==0){
            //if investment doesn't exists then a new record will need to be inserted
            const {Company_ID}=await tblsp500CompaniesSQLModel.findCompany(Stock)//find company ID of the stock from db
            const {User_ID}=await tblAccountsSQLModel.findByEmail(email);//find user_ID from email in db 
            if (QuantityOfShares!==null & ValueofInvestment!== null) {//check to see if QuantityofShares and ValueofInvestment are both not null
                const invested=await tblInvestmentsSQLModel
                    .insertNewInvestment(User_ID,Company_ID,QuantityOfShares,ValueofInvestment)//Add new record in db for the investment
            }
            
        } else{
            //means there is already an investment
            const Company_ID= result[0].Company_ID[0];//get Company_ID
            const User_ID=result[0].User_ID[0];//get User_ID
            
            if (QuantityOfShares!==null & ValueofInvestment!== null) {//check to see if QuantityofShares and ValueofInvestment are both not null
            const invested=await tblInvestmentsSQLModel
                .updateInvestment(User_ID,Company_ID,QuantityOfShares,ValueofInvestment)//update the existing investment record to add the new investment amount to it
            }
        }
        return res.status(200)
    } catch (err){
        return res.status(500)
    }
}
//purpose: to get all data of companies that fall into a particular batch and return it
const getCompaniesData =async(req,res)=>{
    try{
        const {batchNo}=req.body//get batchNo from body
        
        const result=await tblBasicStockDataSQLModel.getbatchcompanyData(batchNo);//returns all data for that batch of companies
        return res.status(200).json({data:result})//if all is successful then the data is sent back in response body in JSON format with status code 200
    }catch(err){
       return  res.json({error:"unable to pull up Investments"})//in the event of an error response with status code 500 is sent back
    }
}
//purpose: to get commpanies price data from historic to present +the latest price prediction so that it can be displayed on a graph on the front-end
const getGraphData =async(req,res)=>{
    try{
        const {Symbol}=req.body//get Symbol from body
       
        const result=await tblBasicStockDataSQLModel.getGraphData(Symbol)//get price data +prediction from tblBasicStockData
        
       return res.status(200).json({data:result})//send back data as JSON response with status code 200 if no errors
    }catch(err){
        
       return  res.json({error:"unable to pull up Investments"})//in the event of an error send response with an error 
    }
    
}
//purpose: to get all investments of a User
const getInvestments=async(req,res)=>{
    try{
       
        const {email}=req.body;//get email from body
       
        const {User_ID}=await tblAccountsSQLModel.findByEmail(email);//returns the corresponding User_ID for that email
        
        const result=await tblInvestmentsSQLModel.findAllInvestments(User_ID);
        console.log("h")//returns all investments of the particular user
        res.status(200).json({data:result})//sends back the investments as a JSON response
    }catch(err){
        res.status(500).json({error:"unable to pull up Investments"})
    }

}
//purpose:generates a new access Token which encodes the data in argument user and set tthe expiry of the AccessToken to 1 min
async function generateAccessToken(user) {
    return new Promise((resolve, reject) => {
      jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '1m' }, (err, token) => {
        if (err) return reject(err);
        resolve(token);
      });
    });
}

//purpose:generates a new refresh token which encodes the data in argument user and set tthe expiry of the Token to 1 day
async function generateRefreshToken(user) {
    return new Promise((resolve, reject) => {
        jwt.sign(user,process.env.REFRESH_TOKEN_SECRET,{ expiresIn: '1m' }, (err,token)=>{
        if (err) return reject(err);
        resolve(token);
        });
    });
}

//purpose: to authenticate the AccessToken in the authHeader section of the http request and it's checked if it's valid and if it's expired or if it's not authentic auth:false and expired:true is sent back, otherwise just auth:true is sent back
async function authenticateToken(req,res,next){
    
    const authHeader=req.headers['authorization'];
    const token =authHeader && authHeader.split(' ')[1];
    if(token==null) return res.json({auth:false});
    jwt.verify(token,process.env.ACCESS_TOKEN_SECRET,(err,user)=>{
        if(err) return res.json({auth:false,expired:true});
        req.user=user;
        res.status(200).json({auth:true,expired:false})
        next();
    })
}
//purpose: to get the Live stock Data for a list of stocks from another external api(finhub) and send the data to the front-end
async function getLiveStockData(req,res){
    try {
        const { Companies } = req.body;

        
        const api_key = finnhub.ApiClient.instance.authentications['api_key'];
        api_key.apiKey = "cr2aflpr01qgsq6lr6cgcr2aflpr01qgsq6lr6d0";
        const finnhubClient = new finnhub.DefaultApi();
        
        
        const promises = Companies.map(company =>
            new Promise((resolve, reject) => {
                finnhubClient.quote(company, (error, data, response) => {
                    if (error) {
                        reject({ company, error });
                    } else {
                        resolve({ company, data });
                    }
                });
            })
        );

        // Wait for all promises to resolve
        const results = await Promise.allSettled(promises);

        
        res.status(200).json({ data: results.map(result => result.value) });
    } catch (error) {
       
        res.status(500).json({ error: "Failed to fetch stock data" });
    }
}
//purpose:to get the List of all Stock symbols and send this to the front-end
async function getAllCompanySymbols(req,res){
    try{
        const Names=await tblsp500CompaniesSQLModel.getCompanySymbols()
        
        return res.status(200).json({data:Names})

    }catch(error){
        return res.status(500).json({error:"Failed to get company Names"})
    }
    
    
}
//purpose:to get the count of different industrys that a particular user has invested in and send this back to the front end(ex:[(1,"Technology"),..])
async function getIndustrySpreadOfInvestments(req,res){
    try{
        const {email}=req.body;
        
        const {User_ID}=await tblAccountsSQLModel.findByEmail(email);
        
        const spread=await tblInvestmentsSQLModel.getInvestmentIndustrySpread(User_ID)
        return res.status(200).json({spread})
    }catch(error){
        return res.status(500).json({error:"unable to get Investment Spread"})
    }

}
//purpose: to get the Most recent Stock sentiment from tblBasicStockData and send this to the front-end
async function getSentiment(req,res) {
    try{
        
        const {Symbol}=req.body
        
        const result=await tblBasicStockDataSQLModel.findlateststocknewssentiment(Symbol)

      
       return res.status(200).json({data:result==1?"Positive":"Negative/Neutral"})
    }catch(err){
        return res.status(500).json({error:"unable to get News Sentiment"})
    }
}

module.exports={
    signIn,
    signUp,
    authenticateToken,
    getNewAccessToken,
    signOut,
    predict,

    makePurchase,
    getInvestments,
    getCompaniesData,
    getGraphData,
    getLiveStockData,
    getAllCompanySymbols,
    getIndustrySpreadOfInvestments,
    getSentiment
}