import numpy as np
import ta #importing technical analysis library to carry out technical analysis on the stock data in order to identify any special indicators
import DBoperations as db #import dboperations file which has all the SQL classes
import pandas as pd #allows us to work with pandas data frame 


class specialIndicators():
    @staticmethod
    def MACDDetector(df):
        df['Decision MACD']=np.where((df.MACD_diff>0)& (df.MACD_diff.shift(1)<0),True,False)#make Decision MACD column in data frame True when the MACD_diff column in the data frame for that record is greater then 0 and the  MACD_diff column of the previous days record is negative, else False
    @staticmethod
    def GoldenCrossDetector(df):
        df['GCSignal']=np.where(df['SMA20']>df['SMA50'],True,False)#make GCSignal column True if the SMA20 field of the record is greater then the SMA50 of that record, else false
        df["GoldenCross"]=df['GCSignal'] & df['GCSignal'].shift(1).apply(lambda x: not x)#Make Golden Cross column True if the GC signal Value of the record is True bu the GCsignal of the previous Days record is False, else False
    @staticmethod
    def RSI_SMADetector(df):
        
        df['RSI/SMA']=np.where((df.Close_price>df.SMA200)&(df.RSI10<30),True,False)#Make RSI/SMA True if the records Close price is greater then the SMA200(simple moving average over 200 days) and if the RSI of the record is less then 30, else False
    @staticmethod
    def FindSpecialIndicators(Symbol):
        query=db.tblBasicStockDataSQL()
        results=query.Get2daysdataSymbol(Symbol)#Get just last 2 days stock price Data
        print(results)
        columns=["Company_ID","Date","Open_Price","High_Price","Low_Price","Close_price","Adj_Close_price","Volume","RSI15","RSI10","EMAF","EMAM","EMAS","MACD_diff","SMA200","SMA20","SMA50","Sentiment","Prediction_Adj_Close_price"]
        df = pd.DataFrame(results, columns=columns)#convert the data from the db into a pandas Data Frame
        df=df.drop(columns=["Company_ID"]) #remove Company_ID column
        df=df.set_index('Date')#set Date as inded of data frame
        

        
        specialIndicators.MACDDetector(df)#checks for MACD Difference technical indicator 
        specialIndicators.GoldenCrossDetector(df)#checks for Golden Cross technical indiactor 
        specialIndicators.RSI_SMADetector(df)#checks for RSI/SMA technical indiactor 
       
        columns_to_select = ['Decision MACD', 'GoldenCross', 'RSI/SMA']  # Specify the columns you want
        first_record_dict = df[columns_to_select].iloc[0].to_dict() #convert the pandas data frame to dictionary (ex:{Decision Macd:true,GoldenCross:true,RSI/SMA:true})

    
        return first_record_dict



    
