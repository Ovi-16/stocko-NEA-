from flask import Flask, request, jsonify #need falsk library to handle server requests
import DBoperations as db#need to import dboperations file to use the SQL classes
import GraphNetwork as GN#need the Graph Network class to create recommendation graphs
import GraphNeuralNetworkMLModel as GNN#need the Graph Neural Network Ml model file to perform predicitons on the recommendation graph
from datetime import datetime#need the datetime libray to get current date and time
import pytz#need python timezone library to get time in New York stock exchange
from flask_cors import CORS
from specialIndicators import specialIndicators as si#need this library to find special indicators in stock data
tblInvestmentsQuery=db.tblInvestmentsSQL()
tblAccountsQuery=db.tblAccountsSQL()

app = Flask(__name__)
CORS(app) 
#purpose: to get the current date and time at the New york stock exchange
def GetDateInNewYork():
    timezone=pytz.timezone("America/New_York")
    dateInNewYork=datetime.now(timezone).strftime("%Y-%m-%d")
    return dateInNewYork

##########ROUTES##########ROUTES############ROUTES#################ROUTES##################ROUTES##########ROUTES##########
#purpose: to retrain the graph neural network when for example a user makes a new purchase and so-on fro more accurate reccomendations
@app.route('/train', methods=['POST'])
def train_model():
    TODAYSDATE=GetDateInNewYork()#Gets Date in New york
    RecommendationGraph=GN.Graph.GenerateRecommendationGraph(TODAYSDATE)#passes the current date into generate recommendation Graph method of the Graph Class which will generate a new Graph object which will be the brand new recommendation graph
    GNN.RecommendationGNN.train_model(RecommendationGraph)#makes use of the train_model method in the RecommendationGNN class to train the model on the new recommendation graph
    return jsonify({"status":"Done"}),200
##############################################
#purpose: to generate 5 new Stock recommendations for a particular user
@app.route('/recommend', methods=['POST'])
def recommend():
    # Get JSON data from the request
    data = request.get_json()
    
    # if there is no email field replace with 0
    email = data.get('email', 0)
    
    AmountOfInvestments=tblInvestmentsQuery.GetCountOfInvestmentsOfUser_ByEmail(email)#get the count of investments made till date
    
    if AmountOfInvestments==0:#checks if the count is 0 and if so predicitons can't be made with the graph neural network model so send back error
        print("yes")
        return jsonify({'error': "You have made No investments can not give reccomendations"}),200
    User_ID=tblAccountsQuery.GetUserID_FromEmail(email)#get's the User_ID from the email
    
    TODAYSDATE=GetDateInNewYork()#get's current date in NY
    
    RecommendationGraph=GN.Graph.GenerateRecommendationGraph(TODAYSDATE)#generates a new recommendationGraph
    
    Recommendations=GNN.RecommendationGNN.get_Recommendations(RecommendationGraph,User_ID)#get's stock recommendations for that particular User_ID from the recommendation graph using the Recommendation GNN class
 
    return jsonify({'Recommendations':Recommendations}),200
#############################
#purpose: to find if a particular stock's price movements are showing any special indicators and return this back to the front-end
@app.route('/SpecialIndicator', methods=['POST'])
def SpecialIndicator():
    print("helo")
    data = request.get_json()#get's json body
    Symbol=data.get("Symbol",0)# if there is no Symbol field replace with 0
    SpecialIndicators=si.FindSpecialIndicators(Symbol)#Use special INdicators Class method FindSPecialIndicators which will return whether or not any special Indicators are present in the stocks current price movement 
    print(SpecialIndicators)
    return jsonify(SpecialIndicators),200 

#####################


if __name__ == '__main__':
    app.run(debug=True)