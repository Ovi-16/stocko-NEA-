//these are the configuration details needed to connect server to the MSSQL database server
require('dotenv').config();
const config={
    user: 'Oviya',
    password: 'poo',
    server:'OVI_LAPTOP',
    database: 'Stocko',
    options:{
        trustServerCertificate:true,
        enableArithAbort:true,
        trustedconnection:false,
        instancename:'MSSQLSERVER01'
    }, 
    port:1433, 
    }

module.exports=config;