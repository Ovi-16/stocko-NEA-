import sqlite3
import pandas as pd
from companyLoad import CompanyLoad
import DBoperations as db
from predict import Predict
from NewsSentiment import NewsSentiment
connection=sqlite3.connect('../StockoDB/Stocko.db')
cursor = connection.cursor()
query=f"""
CREATE TABLE tblAccounts (
	User_ID INTEGER PRIMARY KEY, 
	Name TEXT NOT NULL,
	Email TEXT NOT NULL,
	Password TEXT NOT NULL,
	RefreshToken TEXT NOT NULL
)
CREATE TABLE tblsp500companies (
    Company_ID INTEGER PRIMARY KEY, 
    Symbol TEXT NOT NULL UNIQUE, 
    Shortname TEXT, 
    Longname TEXT, 
    Sector TEXT, 
    Industry TEXT, 
    City TEXT, 
    State TEXT, 
    Country TEXT, 
    Longbusinesssummary TEXT, 
    Cluster INTEGER
);
CREATE TABLE tblInvestments (
    User_ID INTEGER, 
    Company_ID INTEGER, 
    QuantityOfShares INTEGER , 
    InvestmentAmount REAL , 
    PRIMARY KEY (User_ID, Company_ID), 
    FOREIGN KEY (User_ID) REFERENCES tblAccounts(User_ID) ON DELETE CASCADE, 
    FOREIGN KEY (Company_ID) REFERENCES tblsp500companies(Company_ID) ON DELETE CASCADE
);

CREATE TABLE tblBasicStockData (
    Company_ID INTEGER,
    Date TEXT NOT NULL,
    Open_price REAL,
    High_price REAL,
    Low_price REAL,
    Close_Price REAL,
    Adj_Close_price REAL,
    Volume REAL,
    RSI15 REAL,
    RSI10 REAL,
    EMAF REAL,
    EMAM REAL,
    EMAS REAL,
    MACD_diff REAL,
    SMA200 REAL,
    SMA20 REAL,
    SMA50 REAL,
    Sentiment INTEGER,
    Prediction_Adj_Close_price REAL,
    PRIMARY KEY (Company_ID, Date), -- Composite primary key (optional)
    FOREIGN KEY (Company_ID) REFERENCES tblsp500companies(Company_ID) ON DELETE CASCADE
);


"""
cursor.execute(query)#run query to create all tables
connection.commit()
#Query to load all data for tblsp500companies from csv
df = pd.read_csv('./sp500_companies_cleaned.csv')
for row in df.itertuples(index=False, name=None):
    print(row)
    cursor.execute(f"INSERT INTO tblsp500companies VALUES (?,?,?,?,?,?,?,?,?,?,0)", row)

# # Commit changes and close the connection
connection.commit()
cursor.close()
connection.close()

CompanyList=db.tblsp500CompaniesSQL().GetCompanyList()#get list of companies
#below loop is to load all company price movement data into tblBasicStockData from when first introduced to the last update of website "2025-03-12"
for (Company_ID_,Ticker) in CompanyList:
    Company=CompanyLoad(Ticker,Company_ID=Company_ID_)
    data=Company.getHistoricData(Ticker)
    print(data)
    Company.cleanData(data)
    Company.InsertAllHistoricData() 
#below is to load the Predicted price next day close price from LSTM model for "2025-03-12" into tblBasicStockData
for (Company_ID,Symbol) in CompanyList:
    Date="2025-03-12"
    prediction=Predict(Company_ID,Ticker=Symbol)
    prediction.LoadPrediction(Date)
#below is to load the Predicted News sentiment from XGBOOST model for "2025-03-12" into tblBasicStockData

for (Company_ID_,Ticker) in CompanyList:
    
    Company=NewsSentiment(Company_ID_,Ticker=Ticker)
    Date="2025-03-12"
    Company.StoreNewsSentiment(Date)
