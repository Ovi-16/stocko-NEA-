import finnhub# need thsi library the news data
import joblib # need the library to load the model the news sentiment machine learning model
from scipy import stats #need stats libray to compute some simple statistical calculations
import pandas as pd #need pandas library to work with pandas data frame for easier processing 
import DBoperations as db#need to import DBoperations file as it contains all the SQL classes
import requests#need request library to make requests to external API

class NewsSentiment():
    def __init__(self,Company_ID,Ticker=None):
        self.Company_ID=Company_ID#attribute to store company ID 
        self.Ticker=Ticker#attribute to store Ticker
    def GetHistoricNewsSentiment(self):
        url = 'https://eodhd.com/api/sentiments?s=btc-usd.cc,aapl.us&from=1992-01-01&to=2024-08-09&api_token=66af9052632980.23105724&fmt=json'#API URL )(endpoint)to get News sentiment of a company over time from 1992 to present day
        data = requests.get(url).json() #send reques to the API endpoint 
        df = pd.DataFrame(data['BTC-USD.CC'])#converts data into a pandas Data frame
        df['date'] = pd.to_datetime(df['date']) #converts data column to datetime format
        df = df.drop('count', axis=1)#remove count column from data frame
        df.columns=['Date','Sentiment'] #rename column names
        
        dictionary_data=df.to_dict(orient='records')#converts dataframe into a lsit of dictionarys where each record is presented by a single dictionary
        dictionary_data=[{**dailySentiment, 'Date':dailySentiment['Date'].strftime('%Y-%m-%d')} for dailySentiment in dictionary_data]
       
        query=db.tblBasicStockDataSQL()
        query.UpdateMany(dictionary_data,1)
        #Update tblBasicStockData with historic News sentiment
    def GetTodayNewsHeadlines(self,Date):
        finnhub_client = finnhub.Client(api_key="cr2aflpr01qgsq6lr6cgcr2aflpr01qgsq6lr6d0")#this API allows you to get current stock news for a particular company
        
        newscollection=finnhub_client.company_news(self.Ticker.replace('-','.'), _from=Date, to=Date)#this will return a list of news for the particular stock specified by the ticker on the Date specified by the Date parameter
        if len(newscollection)!=0:#checks if news has been returned by the API
        
            newscollection = list(map(lambda news: {'headline': news['headline']}, newscollection))#only extracts headline data from the new collection and removes any other unnecessary data 
        return newscollection
    def GetNewsSentiment(self,Date):
        
        newscollection=self.GetTodayNewsHeadlines(Date)#get's todays News Headline for the particular company
        if len(newscollection)!=0:#Checks if the length of the news collection is not 0 
            newscollection=pd.DataFrame(newscollection)#converts the news collection into pandas Data frame
            model_loaded = joblib.load('News_sentiment_xgboost_model.joblib')#load our xgboost News sentiment ML model 
            vectorizer=joblib.load('News_sentiment_vectorizer.pkl')#Load the vectoizer that is used by the news sentiment model 
            newscollection=vectorizer.transform(newscollection['headline'])#vectorize the news headlines (converts the text into a vector of numbers)
            prediction=model_loaded.predict(newscollection)#use the loaded new sentiment model to predict the sentiment of the news
            mode_prediction=stats.mode(prediction).mode#the model will return a string of sentiment for the different news headlines ex:[1,0,1,0,1,1,0,0] 
            #then here the mode is taken so that only 1 value is taken as the sentiment
        else: mode_prediction=0 #the prediction is made to be if there is no news to avoid conflict which means it's set to neagtive/neutral
        return int(mode_prediction)
    def StoreNewsSentiment(self,Date):
        sentiment=self.GetNewsSentiment(Date)#Gets the News sentiment of that day 

        db.tblBasicStockDataSQL().UpdateOne({"Date":Date,"Sentiment":sentiment},self.Company_ID) #the newsentiment is updated in tblBasicStock Data