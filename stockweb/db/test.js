const sqlite3 = require('sqlite3').verbose();
const { promisify } = require('util');
const db = new sqlite3.Database('../StockoDB/Stocko.db');
const run = promisify(db.run.bind(db));
const get = promisify(db.get.bind(db));
const all = promisify(db.all.bind(db));
// const bug=async()=>{
// const users = await get(`SELECT * FROM tblsp500companies WHERE Company_ID=1`);
// console.log(users)}
// bug();
// db.close();
const {
    BaseSQL,
    tblBasicStockDataSQL,
    tblsp500CompaniesSQL,
    tblInvestmentsSQL,
    tblAccountsSQL,
    
    }=require("./dbSQLClass.js")
    const tblBasicStockDataSQLModel=new tblBasicStockDataSQL();
    const tblsp500CompaniesSQLModel=new tblsp500CompaniesSQL();
    const tblInvestmentsSQLModel=new tblInvestmentsSQL();
    const tblAccountsSQLModel=new tblAccountsSQL();
const bug=async()=>{
    const result=await tblBasicStockDataSQLModel.findlateststockpredictionbysymbol('AAPL')
    console.log(result)
}
bug()