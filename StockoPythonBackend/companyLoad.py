import yfinance as yf#to get stock historic data
import pandas as pd#to work with pandas Data frame for easy analysis
import pandas_ta as p_ta #to carry out technical analysis on data frame
import ta #to carry out general technical analysis
import DBoperations as db #to import DBoperations file to access SQL classes

class CompanyLoad():
    def __init__(self,Ticker,Company_ID=None,Data_To_Load=None):

        self.Ticker=Ticker
        self.Company_ID=Company_ID
        self.Data_To_Load=Data_To_Load
    #purpose:To take the Data in it's attribute Data_To_Load(which contains price data over long period of time) and insert it into tblBasicStockData
    def InsertAllHistoricData(self):
        query=db.tblBasicStockDataSQL()
        data=[{"Company_ID":self.Company_ID,**dictionary} for dictionary in self.Data_To_Load]#convert it to a dictionary format as required by InsetMany method
        query.InsertMany(data)
        
        
    #purpose:get Price Data all the way from 1912 to present day of a particular stock(specified by company argument) from yahoo finance library 
    @staticmethod
    def getHistoricData(company):
        data = yf.download(tickers=company, start = '1912-08-01',end = '2025-03-13',auto_adjust=False)#returns Date,AdjustedClosePrice,ClosePrice,HighPrice,LowPrice,OpenPrice,High_price,Volume
        data=pd.DataFrame(data)#convert to data frame for easy processing
        return data
    #purpose:clean the Data from the yahoo finance library and add addtional columns before loading it into tblBasicStockData
    def cleanData(self,data):        
        data = data.reset_index()#Date is usually the index with yahoo finance data so this is to add a differnet index that's not Date
        data.columns=['Date','Adj_Close_price','Close_price','High_price','Low_price','Open_price','Volume'] #rename columns to the one's in tblBasicStockData
        #ADD additional stock metrics columns in pandas Data Frame
        data['RSI15']=p_ta.rsi(data.Close_price, length=15)#calcualtes RSI over 15 day on the Close price column dat and adds new colum RSI15 for these values 
        data['RSI10']=ta.momentum.rsi(data.Close_price,window=10)#Creates new column RSI10 to store the RSI calcualted over the previous 10 day window
        data['EMAF']=p_ta.ema(data.Close_price, length=20) #Creates New column EMAF to stotre the Ema value it calculates over the past 20 day window on the Close_price
        data['EMAM']=p_ta.ema(data.Close_price, length=100 )#Creates New column EMAM to stotre the Ema value it calculates over the past 100 day window on the Close_price
        data['EMAM'] = data['EMAM'].fillna(data['EMAM'].expanding().mean())#Where the EMAM column value is Null as there is no 100 days before that day to calculate ema, store an expanded mean of the values that are present 
        data['EMAS']=p_ta.ema(data.Close_price, length=150 )#Creates New column EMAS to store the Ema value it calculates over the past 150 day window on the Close_price
        data['EMAS'] = data['EMAS'].fillna(data['EMAS'].expanding().mean())#Where the EMAS column value is Null as there is no 100 days before that day to calculate ema, store an expanded mean of the values that are present 
        data['MACD_diff']=ta.trend.macd_diff(data.Close_price)#Creates New column MACD_diff to store the macd_diff calculates based on the Close_prices
        
        
        
        data['SMA200'] = data['Close_price'].rolling(window=200, min_periods=1).mean()#Creates New column SMA200(that store the simple moving average over the past 200 day window calculated on the Close_price)and if there is at any point less then 200 days worth of Close_prices before the record then it takes a mean of the amount of values available
        data['SMA20']=ta.trend.sma_indicator(data.Close_price,window=20 )#Creates New column SMA20(that store the simple moving average over the past 20 day window calculated on the Close_price)
        data['SMA50']=ta.trend.sma_indicator(data.Close_price,window=50 )#Creates New column SMA50(that store the simple moving average over the past 50 day window calculated on the Close_price)
        data.dropna(inplace=True) #remove records from data frame where there are any null values
       
        
        dictionary_data=data.to_dict(orient='records')#convert into a list of dictionary where each dictionary represent 1 record like this [{Date:12,closeprice:150,openprice:160},{Date:13,closeprice:170,openprice:150},...]
        #List and Dictionary comprehension to convert Date Key's value into a string time object from a pandas time object
        dictionary_data=[{**dailydata, 'Date':dailydata['Date'].strftime('%Y-%m-%d')} for dailydata in dictionary_data]
        
        self.Data_To_Load=dictionary_data#store in Data_To_Load attribute