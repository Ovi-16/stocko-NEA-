
const { format } =require( 'date-fns');//format library to format dates
const sqlite3 = require('sqlite3').verbose();//library to run SQL query on new SQL lite sb
const { promisify } = require('util');//library for promisifying db execute functions

class BaseSQL {
    constructor(tableName) {
      this.tableName = tableName;
      
    }
    //this function now returns 4 functions 
    // (run,get,all) run should be used to execute
    //  UPDATE DELETE INSERT queries, get should be used for
    //  SELECT queries that only return one record and all should be
    //  used for SELECT queries that return multiple records 
    async executeQuery() {
      const db = new sqlite3.Database('../StockoDB/Stocko.db');
      const run = promisify(db.run.bind(db));
      const get = promisify(db.get.bind(db));
      const all = promisify(db.all.bind(db));
      return [run,get,all]
    }
    //used to get all values in a table
    async findAll() {
      try{
        const query = `SELECT * FROM ${this.tableName};`;
        const [run,get,all]=await this.executeQuery();
        const result=await all(query)
        return result;
      }catch(err){
        throw err
      }
    }
    //used to find a particular record in a table that has a particular id specified by the arguement
    async findById(id) {
        try{
          const query = `SELECT * FROM ${this.tableName} WHERE Id = ${id};`;
          const [run,get,all]=await this.executeQuery();
          const result=await get(query)
          return result;
        }catch(err){
          throw err
        }
      }
    
    //used to insert new record into a particular table 
    async create(data) {
        try{
          const query = `INSERT INTO ${this.tableName}("Name","Email","Password","RefreshToken") VALUES (${data});`;
          const [run,get,all]=await this.executeQuery();
          const result=await run(query)
          return result;
        }catch(err){
          throw err
        }
    }
    //used to update a particular table and set it new data specified by argument data and where the id is equal to id specified by argument 
    async update(id, data) {
      try{
        const query = `UPDATE ${this.tableName} SET ${data}  WHERE Id = ${id};`;
        const [run,get,all]=await this.executeQuery();
        const result=await run(query)
        return result;
      }catch(err){
        throw err
      }

    }
    //used to delete records in a particular table where the id is equal to id specified by argument 
    async delete(id) {
        try{
          const query = `DELETE FROM ${this.tableName} WHERE Id = ${id};`;
          const [run,get,all]=await this.executeQuery();
          const result=await run(query)
          return result;
        }catch(err){
          throw err
        }
    }
}
class tblBasicStockDataSQL extends BaseSQL {
    constructor() {
        super('tblBasicStockData');
    }
    //used to find most recent value in the Prediction_Adj_Close_price column in the tblBasicStockData table for a particular stock based on the Symbol (Makes use of Cross table parameterised SQl)
    async findlateststockpredictionbysymbol(Symbol){
        const query = `SELECT Prediction_Adj_Close_price FROM tblBasicStockData,tblsp500companies WHERE tblsp500companies.Symbol='${Symbol}' AND tblBasicStockData.Company_ID=tblsp500companies.Company_ID ORDER BY Date DESC LIMIT 1;`;
        try {
            const [run,get,all]=await this.executeQuery();
            const result = await get(query);
            
            return result.Prediction_Adj_Close_price;
        } catch (error) {
           
            throw error;
        }
        
    }
    //used to find most recent value in the Sentiment column in the tblBasicStockData table for a particular stock based on the Symbol (Makes use of Cross table parameterised SQl)
    async findlateststocknewssentiment(Symbol){
      const query = `SELECT Sentiment FROM tblBasicStockData,tblsp500companies WHERE tblsp500companies.Symbol='${Symbol}' AND tblBasicStockData.Company_ID=tblsp500companies.Company_ID ORDER BY Date DESC LIMIT 1`;
       
        try {
            const [run,get,all]=await this.executeQuery();
            const result = await get(query);
            
            return result.Sentiment
        } catch (error) {
            throw error;
        }
    }
    //Used to retrieve the date of the tblBasicStockData record from five records prior to the latest.
    async find5daysbackdate(Company_ID){
        const query=`SELECT Date FROM tblBasicStockData 
          WHERE Company_ID=${Company_ID} ORDER BY Date DESC 
          LIMIT 5`
        try {
          const [run,get,all]=await this.executeQuery();
          const results = await all(query);
            
          return results;
        } catch (error) {
            console.error("Error executing query:", error);
            throw error;
        } 
    }
    //used to get company Data for the last 5 days from tblBasicStockData and tblsp500companies (Makes use of cross-table parameterized SQL)
    async getpast5DayscompanyData(){
    
        const date=await this.find5daysbackdate(1)
        const formatteddate=date.map(item=>{
          const date = new Date(item.Date);
          return `'${date.toISOString().slice(0, 10)}'`
        }//convert Date to a format required by the SQL query
        )
        const query=`SELECT Shortname,tblBasicStockData.Company_ID,Date,Open_price,High_price,Low_price,Close_price FROM tblBasicStockData,tblsp500companies WHERE Date IN (`;
        
        const dateList = formatteddate.join(", ");//converts date lsit to string format as required by the SQL query
    
      
        const fullQuery = query + dateList + `) ORDER BY Company_ID`;// make final query with the formatted dates
    
        try{
          const [run,get,all]=await this.executeQuery();
          const results = await all(fullQuery);
         
          return results;
        }catch(error){
          
          throw error;
        }
    
    }
    //used to get company Data for the last 5 days for all companies that fall into a particular batch 
     //(batches are made from company_ID's where the frist 20 fall into batch 1 next 20 batch 2 and so on) 
     //from tblBasicStockData and tblsp500companies (Makes use of cross-table parameterized SQL)
    async getbatchcompanyData(batchNo){
        const BatchSize=20
        const date=await this.find5daysbackdate(1)//get date 5 records ago
        const formatteddate=date.map(item=>{
          const date = new Date(item.Date);
          return `'${date.toISOString().slice(0, 10)}'`//convert Date to a format required by the SQL query
        }
        )
        const query=`SELECT Symbol,Shortname,tblBasicStockData.Company_ID,Date,Open_price,
        High_price,Low_price,Close_price FROM tblBasicStockData,tblsp500companies WHERE Date IN (`;
        
        const dateList = formatteddate.join(", ");//makes dates into a strng seperated by commas as needed for the SQL query
    
      
        const minCompany_ID=batchNo===0?batchNo*BatchSize:batchNo*BatchSize+1//find the starting compnay_ID for that batch
        const maxCompany_ID=minCompany_ID+19//find the last compnay_ID for that batch
        const fullQuery = query + dateList + `) AND ${minCompany_ID} <= tblBasicStockData.Company_ID 
        AND tblBasicStockData.Company_ID<=${maxCompany_ID} AND
         tblBasicStockData.Company_ID= tblsp500companies.Company_ID ORDER BY tblBasicStockData.Company_ID`
        //finish constructing the query
      
    
        try{
          const [run,get,all]=await this.executeQuery();
          const results =await all(fullQuery);
          
          return results;
        }catch(error){
          console.log("Error");
          throw error;
        }
    
    }
    //Get all Open_price's from tblBasicStockData for a particular stock symbol and the latest Prediction_Adj_Close_price for the stock (so that it can be displayed on the individuval companies stock price graphs) 
    //and also makes use of cross-table parameterized sql
    async getGraphData(Symbol){
        console.log("symbolb",Symbol)
        const dataQuery=`SELECT Date,Open_price FROM tblBasicStockData,
        tblsp500companies WHERE tblsp500companies.Company_ID=tblBasicStockData.Company_ID 
        AND Symbol='${Symbol}' ORDER BY Date DESC`
        var dataQueryResults;
        var predictionQueryResults;
        const [run,get,all]=await this.executeQuery();
        // var final;
        // need to add prediction data as well
        try{
          
          dataQueryResults = await all(dataQuery);
          
          // return results.recordset;
        }catch(error){
          console.log(error);
          throw error;
        }
        
        dataQueryResults=dataQueryResults.map((result)=> {
          
           return {
            ...result, // Spread the existing fields
            Date: format(new Date(result.Date), 'yyyy-MM-dd'), // Format the `Date` field
          };
        })
        
        // console.log(dataQueryResults)
        const predictionQuery=`SELECT Prediction_Adj_Close_price 
        FROM tblBasicStockData,tblsp500companies 
        WHERE tblsp500companies.Company_ID=tblBasicStockData.Company_ID 
        AND Symbol='${Symbol}'AND Date='${dataQueryResults[0].Date}'`
        // console.log(predictionQuery)
        try{
          predictionQueryResults = await get(predictionQuery);
          // console.log(predictionQueryResults.recordset)
          // return results.recordset;
        }catch(error){
          console.log("Error");
          throw error;
        }
      
        const final=dataQueryResults
        final.unshift(predictionQueryResults)
        
        return final
    }
}

class tblsp500CompaniesSQL extends BaseSQL {
    constructor() {
        super('tblsp500Companies');
    }   
    //get's all company Data in tblsp500companies for a particular stock based on it's Symbol taken from it's argument 
    async findCompany(Symbol){
        const [run,get,all]=await this.executeQuery();
        const query = `SELECT * FROM tblsp500Companies WHERE Symbol = '${Symbol}';`;
        try {
          const result = await get(query);
           
          return result;
        } catch (error) {
            console.error("Error executing query:", error);
            throw error;
        }
    }
    //Get's the Symbols of all Stocks in tblsp500companies
    async getCompanySymbols(){
        const [run,get,all]=await this.executeQuery();
        const query=`SELECT Symbol FROM tblsp500companies ORDER BY Company_ID`
        try{
          const result=await all(query)
          return result
        }catch(error){
          
          throw error
        }
    }

}
class tblInvestmentsSQL extends BaseSQL {
    constructor() {
        super('tblInvestments');
    }  
    //finds all Data related to a particular Stock investment(based on the Symbol it takes as an argument) for a particular user  (based on theit email) and makes use of cross-table parameterized sql
    async findInvestment(Symbol,Email){
        const [run,get,all]=await this.executeQuery();
        
        const query=`SELECT * FROM tblInvestments,tblsp500companies,tblAccounts 
          WHERE tblInvestments.Company_ID=tblsp500companies.Company_ID 
          AND tblsp500companies.Symbol='${Symbol}'
          AND tblAccounts.User_ID=tblInvestments.User_ID 
          AND tblAccounts.Email='${Email}'`
        
        
        try{
          const results =await all(query);
          return results;
        }catch(error){
          
          throw error;
        }
  
      }
    //finds all investments made by a user from from tblInvestmetns based on their User_ID and makes use of cross-table parametized sql
    async findAllInvestments(User_ID){
      const [run,get,all]=await this.executeQuery();
        const query=`SELECT tblsp500companies.Symbol,tblInvestments.QuantityOfShares,tblInvestments.InvestmentAmount 
        FROM tblInvestments,tblsp500companies WHERE tblInvestments.User_ID=${User_ID} 
        AND tblInvestments.Company_ID=tblsp500companies.Company_ID ORDER BY tblsp500companies.Company_ID ;`
        try{
            const results = await all(query);
            return results;
        }catch(error){
           
            throw error;
        }
    }  
    //inserts into tblInvestments a new investment record with the values it takes from it's arguments
    async insertNewInvestment(User_ID,Company_ID,QuantityOfShares,InvestmentAmount){
      const [run,get,all]=await this.executeQuery();
        const query=`INSERT INTO tblInvestments VALUES(${User_ID},${Company_ID},${QuantityOfShares},${InvestmentAmount})`;
        try{
          const results = await run(query);
          return results;
        }catch(error){
          
          throw error;
        }
    }
    //updates QuantityOfShares and InvestmentAmount of a particular investment record in tblInvestments Where Company_ID and User_ID are equal to the values specified by it's arguments 
    async updateInvestment(User_ID,Company_ID,QuantityOfShares,InvestmentAmount){
      const [run,get,all]=await this.executeQuery();
        const query=`UPDATE tblInvestments SET QuantityOfShares=QuantityOfShares+${QuantityOfShares}, InvestmentAmount=InvestmentAmount+${InvestmentAmount} WHERE User_ID=${User_ID} AND Company_ID=${Company_ID}`;
        try{
          const results = await run(query);
          return results;
        }catch(error){
          
          throw error;
        }
    }
    //get count of different Industries that a praticular user has invested in (ex:{Tech:5,ConsumerElectronics:2})
    async getInvestmentIndustrySpread(User_ID){
        const [run,get,all]=await this.executeQuery();
        const query=`SELECT Industry, COUNT(*) AS IndustryCount FROM tblsp500companies,tblInvestments WHERE tblInvestments.Company_ID=tblsp500companies.Company_ID AND tblInvestments.User_ID=${User_ID} GROUP BY Industry`
        try{
          const result=await all(query)
          return result
        }catch(error){
          
          throw error
        }
    }
}
class tblAccountsSQL extends BaseSQL {
    constructor() {
        super('tblAccounts');
    }   
    //Find tblAccounts Record Where email equal to the value specified by it's argument 
    async findByEmail(email) {
        const [run,get,all]=await this.executeQuery();
        const query = `SELECT * FROM tblAccounts WHERE Email = '${email}';`;
        try{
          const results = await get(query);
          return results;
        }catch(err){
          throw err
        }
        
    }
    //Find tblAccounts Record Where refreshToken equal to the value specified by it's argument 
    async findByRefreshToken(refreshToken) {
        const [run,get,all]=await this.executeQuery();
        const query = `SELECT * FROM tblAccounts WHERE RefreshToken = '${refreshToken}';`;
        try{
          const results = await get(query);
          return results;
        }catch(err){
          throw err
        }
    }
    //update RefreshToken in tblAccounts where User_ID=id
    async updateRefreshToken(refreshToken,id){
        const [run,get,all]=await this.executeQuery();
        const query = `UPDATE tblAccounts SET RefreshToken = '${refreshToken}'  WHERE User_ID = ${id};`;
        try{
          const result = await run(query);
          return result
        }catch(err){
          throw err
        }
      
    }
    //set's RefreshToken column to null in tblAccounts where a particualr RefreshToken is specified by it's argument
    async deleteRefreshToken(refreshToken,id){
        const [run,get,all]=await this.executeQuery();
        const query = `UPDATE tblAccounts SET RefreshToken = NULL  WHERE RefreshToken='${refreshToken}';`;
        try{
          const result = await run(query);
          return result
        }catch(err){
          throw err
        }
        
    }
}

module.exports={BaseSQL,tblBasicStockDataSQL,tblsp500CompaniesSQL,tblInvestmentsSQL,tblAccountsSQL}
  