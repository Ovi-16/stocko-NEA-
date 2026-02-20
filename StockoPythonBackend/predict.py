import tensorflow as tf
import numpy as np
import yfinance as yf
from datetime import datetime, timedelta,date
import pandas as pd 
from specialIndicators import specialIndicators as si
import DBoperations as db
from sklearn.preprocessing import MinMaxScaler
import keras
#Load ML LSTM stock predicion model file 
model = tf.keras.models.load_model('./lstmmodelnewk2.keras')
class Predict():
    def __init__(self,Company_ID,Company_Data=None,Ticker=None,Date=None,backcandles=30,scalar=None):
        self.Company_ID=Company_ID
        self.Company_Data=Company_Data
        self.Ticker=Ticker
        self.Date=Date
        self.backcandles=backcandles #indicates how much days data prior is required to predict the stock close price
        self.scalar=MinMaxScaler(feature_range=(0,1)) #store the Scaler that allows you to scale all data between 0 and 1 thsi is required by the ML model
    def preProcessData(self):
        
        today_date = date.today()#get todays date from date library
        today_date_str = today_date.strftime("%Y-%m-%d")# convert Date to string and in Y-m-d foramat   
        start_date_str=db.tblBasicStockDataSQL().Get30daysbackdate(self.Company_ID,today_date_str)[0][0]#get 30 record prior date
        
        results=db.tblBasicStockDataSQL().GetCompanyData(self.Ticker,start_date_str,today_date_str)#Get company price movement data from tblBasicStockData for the last 30 records
        columns=['Company_ID','Date','Open_price','High_price','Low_price','Close_price','Adj_Close_price','Volume','RSI15','RSI10','EMAF','EMAM','EMAS','MACD_diff','SMA200','SMA20','SMA50','Sentiment','Prediction_Adj_Close_price']
        data=pd.DataFrame(results,columns=columns)#convert the data in to pandas dataFrame 
        #Add special indicators to the Data frame from the special indicators class
        si.MACDDetector(data)
        si.GoldenCrossDetector(data)
        si.RSI_SMADetector(data)
        data.drop(['Volume','Company_ID', 'Close_price','RSI10','Date','GCSignal','Prediction_Adj_Close_price'], axis=1, inplace=True) #remove these unnecessary columns 
        
        data = data[['Adj_Close_price', 'High_price', 'Low_price','Open_price', 'Sentiment','MACD_diff','Decision MACD','SMA20','SMA50','GoldenCross','RSI15','SMA200','RSI/SMA','EMAF','EMAM','EMAS']]#change the column names of the Data
        data=data.fillna(0)#convert any null values to 0
        #make true/false in these 3 columns below to either 1/0 instead
        data['GoldenCross']=data['GoldenCross'].astype(int) 
        data['RSI/SMA']=data['RSI/SMA'].astype(int)
        data['Decision MACD']=data['Decision MACD'].astype(int)
        data_set_scaled = self.scalar.fit_transform(data)#scale the data between 0 and 1 using the scalarizer in the self.scalr attribute
        
        data_set_scaled=np.expand_dims(data_set_scaled, axis=0)#is used to add an additional dimension to the array so will if data_set_scaled was [] it will make it [[]] this is done as it's the format required by the LSTM model
      
        return data_set_scaled
    #purpose: to make use of the LSTM ML model to make prediction of the Adj_Close_price and returns this value
    def mlModelPredict(self):
        pre_processed_data=self.preProcessData()#first the data is cleaned and additional features are added

        prediction = model.predict(pre_processed_data)#the model then can make a prediction with the data
        
        prediction=np.array(prediction)#converted into an numpy array
        full_feature_array = np.zeros((1, 16))#an additional array of 0f 0's with of dimensions (1,16 is created) like this [[0,0,...]] with 16 0's
        full_feature_array[:, 0] = prediction #will set the first element of the 0 array to the prediction (ex: if prediction=[0.0005] then full_feature_array=[[0.005,0,0,...]])
        prediction=self.scalar.inverse_transform(full_feature_array)#the minmax scalar is reversed by this function which will return the unscaled original values
        
        prediction = prediction[:, 0][0]# and the unscaled prediction vlaue will remain in the same position as before and is extracted

        print(prediction)
        return prediction
    #pupose: store the price predicted by the Ml model on to tblBasicStockData
    def LoadPrediction(self,Date):
        prediction=self.mlModelPredict()
        data={"Date":Date,"Prediction_Adj_Close_price":prediction}
        db.tblBasicStockDataSQL().UpdateOne(data,self.Company_ID)



    


