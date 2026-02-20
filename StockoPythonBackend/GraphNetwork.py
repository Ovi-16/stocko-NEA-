import DBoperations as db#import the SQL clases from file dbOperations
import torch #import torch for formating graph data as requierd by the pytorch ML model
import numpy as np 
from sklearn.feature_extraction.text import TfidfVectorizer #need vectorizer as we're working with text data in many palces
from torch_geometric.data import Data #need Data object as it's a format that's required for all the graph feature vectors for the graph neural network
import re #need the regular expression library to match text patterns
from specialIndicators import specialIndicators #need the special indicators class to identify any special indicators in the stock price data
from NewsSentiment import NewsSentiment #need the New Sentiment class to also get the new sentiment of the different stocks
#Instantiate SQL class objects to make future queries in this code
tblInvestmentsQuery=db.tblInvestmentsSQL()
tblBasicStockDataQuery=db.tblBasicStockDataSQL()
tblsp500companiesQuery=db.tblsp500CompaniesSQL()

    
class Node:
    
    _vectorizer = TfidfVectorizer(token_pattern=r'\b\w+\b')#define a static private attibute that is a TfidVectorizer used to covert text data into a vector of numbers the regex indicated by token_pattern is to ensure that even single characters words are included and vectorized by the vectorizer
    _targetLength=291 #target length that the node feature vector should always be this conssitency is required by the machine learning model
    def __init__(self, id, type=None):
        self.id = id  #Unique identifier for the node
        self.type = type  # type of node ex:StockNode
        
    def extract_features(self):#method called when running Machine learning model, and returns the feature vector of the node
        return[self.id,self.type]   
    
class StockNode(Node):
    def __init__(self, company_Id, priceData,basicData,id):
        super().__init__(id,type=type(self).__name__)#assigns  "StockNode" to type attribute
        self.companyId=company_Id#attribute specifying the Company_ID of the corresponding stock in the db
        self.priceData = priceData#attribute conatining price data of the stock over the past 30 days
        self.basicData=basicData#attribute containing general data relating to the company of the Stock
    #method called when running Machine learning model, and returns the feature vector of the node
    def extract_features(self):
        closePrices=list(map(lambda x:x[5],self.priceData))#extracts just the close price column data from self.priceData attribute
        closePricesMean=sum(closePrices)/len(closePrices)#finds mean of the close prices over the past 30 days
        volatility=np.std(closePrices)#taking the standard deviation of the close prices to find the volatility of the stock
        cleanedStockBasicData=self.basicData[0][2:-1]#removes unnecessary fields from the stock BasicData attribute
        cleanedStockBasicData=tuple(filter(lambda x:x is not None and  not re.match(r'^\W*$', x),cleanedStockBasicData))#removes any fiels in stock Basic data that is None or conatins any special character using the regex matcher
        cleanedStockBasicData=" ".join(cleanedStockBasicData)#converts basicData to a string seperated by spaces
        
     
        vectorizedData = torch.tensor(Node._vectorizer.fit_transform([cleanedStockBasicData]).toarray()[0], dtype=torch.float)#convert stock BAsic Data to a vector using the vectorizer then convert it into a tensor which is the required format for feature vectors in a pytorch Graph neural network
        additional_features = torch.tensor(np.array([closePricesMean, volatility]), dtype=torch.float)#convert the the mean close price and the volatility too into a tensor


        combined_features = torch.cat((additional_features, vectorizedData))#concatenate both the tensors into one final tensor
        if len(combined_features)<Node._targetLength:# check of the tensor meets the Target length requirment for the ML model 
            combined_features = np.pad(combined_features, (0, Node._targetLength - len(combined_features)), 'constant')# if it doesn't add 0's to the end of the tensor until the tensor meets the Target length
        return combined_features
        

class UserNode(Node):
    def __init__(self,user_Id,totalAmountInvested,id):
        super().__init__(id,type=type(self).__name__)
        self.user_Id=user_Id#Attribute that stores the User_ID of the particular user as in the db
        self.totalAmountInvested=totalAmountInvested#To store the Total portfolio worth of the user
    #method called when running Machine learning model, and returns the feature vector of the node
    def extract_features(self):
        feature_Array=[self.totalAmountInvested]#the feature vector contains just 1 element the totalAmountInvested
        if len(feature_Array)<Node._targetLength:#checks to see if the total length of the vector meets the length needed by the ML Model(target Length)
            feature_Array = np.pad(feature_Array, (0, Node._targetLength - len(feature_Array)), 'constant')#if length is lesser then target length adds 0s to the end of the vector until length is equal to the target length
        return feature_Array

class TecnicalIndicatorNode(Node):
    def __init__(self,technical_Indicator_Type,id):
        super().__init__(id,type=type(self).__name__)
        self.technical_Indicator_Type=technical_Indicator_Type#Attribute to store the type of Technical Indicator Node it is there is only 3(MACD_Difference,RSI_SMA,GoldenCross)
    #method called when running Machine learning model, and returns the feature vector of the node
    def extract_features(self):
        feature_Array= [1 if self.technical_Indicator_Type == "GoldenCross" else 0,
                1 if self.technical_Indicator_Type == "RSI_SMA" else 0,
                1 if self.technical_Indicator_Type == "MACD_Difference" else 0]#positions a 1 in a feature vector of length 3 depending on which type of technical indicator it is
        if len(feature_Array)<Node._targetLength:#checks to see if the total length of the vector meets the length needed by the ML Model(target Length)
            feature_Array = np.pad(feature_Array, (0, Node._targetLength - len(feature_Array)), 'constant')#if length is lesser then target length adds 0s to the end of the vector until length is equal to the target length
        return feature_Array
        
        
class NewsSentimentNode(Node):
    def __init__(self,sentiment_Type,id):
        super().__init__(id,type=type(self).__name__)
        self.sentiment_Type=sentiment_Type#Attribute to store the type of Sentiment Node it is there is only 2(positive,negative/neutral)
    def extract_features(self):
        feature_Array=[1 if self.sentiment_Type == "positive" else 0,
                1 if self.sentiment_Type == "negative/neutral" else 0]#positions a 1 in a feature vector of length 2 depending on which type of sentiment it is
        if len(feature_Array)<Node._targetLength:#checks to see if the total length of the vector meets the length needed by the ML Model(target Length)
            feature_Array = np.pad(feature_Array, (0, Node._targetLength - len(feature_Array)), 'constant')#if length is lesser then target length adds 0s to the end of the vector until length is equal to the target length
        return feature_Array

class IndustryNode(Node):
    def __init__(self,industry_Type,id):
        super().__init__(id,type=type(self).__name__)
        self.industry_Type=industry_Type#Attribute to store the type of Industry Node it is 
    def extract_features(self):
        feature_Array=Node._vectorizer.fit_transform([self.industry_Type]).toarray()[0]#applies the vectorizer on the text data for the Industry_Type attribute to convert into a vector of numbers then converts it to a array
        if len(feature_Array)<Node._targetLength:#checks to see if the total length of the array meets the length needed by the ML Model(target Length)
            feature_Array = np.pad(feature_Array, (0, Node._targetLength - len(feature_Array)), 'constant')#if length is lesser then target length adds 0s to the end of the vector until length is equal to the target length
        return feature_Array
class Edge:
        def __init__(self, source, target, weight=None, edge_type=None):
            #Initializing an edge between two nodes with optional weight and type
            self.source = source  # Attribute that stores the source node(starting node) object of that edge ex:a StockNode()
            self.target = target  # Attribute that stores the target node(ending node) object of that edge ex:a IndustryNode()
            self.weight = weight  # Optional weight 
            self.edge_type = edge_type  # Optional edge type ex:is showing,has a, invested etc.
class Graph:
    
    def __init__(self):
        self.nodes = {}  # A dictionary to store nodes by their unique ID where {uniqueID:Node()}
        self.edges = []  # A list to store all edges  where [Edge(),Edege(),....]
        
    #method to find the id of the Industrynode in the self.nodes dictionary(graph) where it's Industry_Type is equal to value specified by it's argument 
    def findIndustryNodeID(self,Industry):
        for id,Node in self.nodes.items():
            
            if type(Node).__name__=="IndustryNode":
                
                if Node.industry_Type==Industry:
                    return id
    #method to find the id of the StockNode in the self.nodes dictionary(graph) where it's Company_ID is equal to value specified by it's argument 
    def findStockNodeID(self,Company_ID):
        for id,Node in self.nodes.items():
            
            if type(Node).__name__=="StockNode":
                if Node.companyId==Company_ID:
                    return id
    #method to find the id of the Usernode in the self.nodes dictionary(graph) where it's user_Id is equal to value specified by it's argument 
    def findUserNodeID(self,User_ID):
        
        for id,Node in self.nodes.items():
            if type(Node).__name__=="UserNode":
                if Node.user_Id==User_ID:
                    return id

        

    def graph_to_pytorch_geometric_data(self):
        # Map node IDs to range from 0 to num_nodes - 1
        id_mapping = {node_id: idx for idx, node_id in enumerate(self.nodes.keys())}
        num_nodes = len(self.nodes)

        # Extract features of all nodes in self.nodes and store and append onto 1 main features vector
        features = []
        for node in self.nodes.values():
            features.append(node.extract_features())
 
        
        features = torch.tensor(features, dtype=torch.float)#convert the feature vector into a tensor as required by the ML model
        
        # Extract edges into a edge index and edge weights vector
        edge_index = []
        edge_weights = []
        for edge in self.edges:#iterate through all edges in graaph(self.edges)
            source_id=edge.source
            target_id=edge.target
            weight=edge.weight
            edge_type=edge.edge_type
            edge_index.append([id_mapping[source_id], id_mapping[target_id]])#append index of the source and target node of the edge to edge_index vector
            edge_weights.append(weight or 1.0)#append weight if present or 1 into the edege weights vector

        #convert both the edge_index and edge_weights vectors to tensors as required by the Ml model
        edge_index = torch.tensor(edge_index, dtype=torch.long).t().contiguous()
        edge_weights = torch.tensor(edge_weights, dtype=torch.float)

        # Create a PyTorch Geometric data object representing the graph as required by the Ml model
        data = Data(x=features, edge_index=edge_index, edge_attr=edge_weights)
        return data
    def GenerateRecommendationGraph(todayDate):
        StartDate=tblBasicStockDataQuery.Get30daysbackdate(1,todayDate)#Gets date 30 records prior to todays Date
        
        id_counter=1#creates a new id counter starting at 1
        MAXCOMPANY_ID=501 #Defined constant indicating the Maximumum possible company_ID
        RecommendationGraph=Graph()# instantiates a new Graph object for the recommendation Graph
        ##################################################
        #Add all industry Nodes the graph 
        Industries=tblsp500companiesQuery.GetAllIndustries()#gets all different industries from db
        for Industry in Industries:#iterates through all industries
            newNode=IndustryNode(Industry[0],id_counter)#Creates a new industry node for each of the industries
            RecommendationGraph.nodes[newNode.id]=newNode#adds Industry node to the nodes dictionary of the recommendationGraph at the key specified by it's id 
            id_counter+=1#increment id_counter

        ###############################################
        #Add all News sentiment Nodes to the graph
        positiveSentimentNode=NewsSentimentNode("positive",id_counter)
        id_counter+=1
        RecommendationGraph.nodes[positiveSentimentNode.id]=positiveSentimentNode
        negative_neutralSentimentNode=NewsSentimentNode("negative/neutral",id_counter)
        id_counter+=1
        RecommendationGraph.nodes[negative_neutralSentimentNode.id]=negative_neutralSentimentNode
        ###################################################
        #Add all Technical Indicator Nodes to the graph
        goldenCrossTechnicalIndicatorNode=TecnicalIndicatorNode("GoldenCross",id_counter)
        id_counter+=1
        RecommendationGraph.nodes[goldenCrossTechnicalIndicatorNode.id]=goldenCrossTechnicalIndicatorNode
        macdDifferenceTechnicalIndicatorNode=TecnicalIndicatorNode("MACD_Difference",id_counter)
        id_counter+=1
        RecommendationGraph.nodes[macdDifferenceTechnicalIndicatorNode.id]=macdDifferenceTechnicalIndicatorNode
        rsi_sma_TechnicalIndicatorNode=TecnicalIndicatorNode("RSI_SMA",id_counter)
        id_counter+=1
        RecommendationGraph.nodes[rsi_sma_TechnicalIndicatorNode.id]=rsi_sma_TechnicalIndicatorNode

        ################################################
        #Add all Stock Nodes to the Graph
        for Company_ID in range(1,MAXCOMPANY_ID+1):#Iterate through all the Company_IDs
            newNodePrices=tblBasicStockDataQuery.GetCompanyPriceDataCompany_ID(Company_ID,StartDate[0][0],todayDate)#Get 30 days price data
            newNodeBasicData=tblsp500companiesQuery.GetCompanyBasicData(Company_ID)#Get basic data on the Stocks company
            newNodeIndustry=newNodeBasicData[0][5]#extract the industry of the company from the Nodes Basic Data
            newNode=StockNode(Company_ID,newNodePrices,newNodeBasicData,id_counter)#instatiate the new stock node and pass in data for it's attributes
            id_counter+=1
            
            RecommendationGraph.nodes[newNode.id]=newNode#insert stock node into Graph.nodes
            IndustryNodeID=RecommendationGraph.findIndustryNodeID(newNodeIndustry)#get the Id of the Industry Node that this Stock node needs to connceted to 

            newEdge=Edge(newNode.id,IndustryNodeID,weight=None,edge_type="is in") #instatiate a new Edge object showing a relationship between the the stocknode and the Industry node that it is in
            RecommendationGraph.edges.append(newEdge)#append the edge to graph.edges
            stockSymbol=tblsp500companiesQuery.GetStockSymbolFromCompanyID(Company_ID)#get stock Symbol from db
            
            newsSentiment=tblBasicStockDataQuery.GetNewsSentiment(Company_ID)#get the Latest News sentiment of the Stock
            if newsSentiment==0:#checks if newSentiment is 0 indicating the stock has negative or neutral sentiment so instantiate a new Edge object between the stocknode and the negative_neutral Node
                newsSentimentEdge=Edge(newNode.id,negative_neutralSentimentNode.id,weight=None,edge_type="is")
                RecommendationGraph.edges.append(newsSentimentEdge)
            elif newsSentiment==1:#checks if newSentiment is 1 indicating the stock has positive sentiment so instantiate a new Edge object between the stocknode and the positive Node
                newsSentimentEdge=Edge(newNode.id,positiveSentimentNode.id,weight=None,edge_type="is")
                RecommendationGraph.edges.append(newsSentimentEdge)

            
            technicalIndicators=specialIndicators.FindSpecialIndicators(stockSymbol)#Find if the Stock price movement is showing any special indicators by calling this method from the special indicators class
            if technicalIndicators["Decision MACD"]==True:#Checks if Decision MACD is True if so it's showing MACD Technical Indicator so a edge is Instantiated between the Stock node and the MACD Difference Technical Indicator Node
                macdDifferenceTechnicalIndicatorEdge=Edge(newNode.id,macdDifferenceTechnicalIndicatorNode.id,weight=None,edge_type="shows")
                RecommendationGraph.edges.append(macdDifferenceTechnicalIndicatorEdge)
            if technicalIndicators["GoldenCross"]==True:#Checks if Golden Cross is True if so it's showing Golden Cross Technical Indicator so a edge is Instantiated between the Stock node and the Golden Cross Technical Indicator Node
                goldenCrossTechnicalIndicatorEdge=Edge(newNode.id,goldenCrossTechnicalIndicatorNode.id,weight=None,edge_type="shows")
                RecommendationGraph.edges.append(goldenCrossTechnicalIndicatorEdge)
            if technicalIndicators["RSI/SMA"]==True:#Checks if RSI/SMA is True if so it's showing RSI/SMA Technical Indicator so a edge is Instantiated between the Stock node and the RSI/SMA Node
                rsi_sma_TechnicalIndicatorEdge=Edge(newNode.id,rsi_sma_TechnicalIndicatorNode.id,weight=None,edge_type="shows")
                RecommendationGraph.edges.append(rsi_sma_TechnicalIndicatorEdge)
           
        #########################
        #ADD all User Nodes to the Graph
        Investments=tblInvestmentsQuery.GetTotalAmountInvestedByUsers()#gets all the portfolio net-worths of all users
        for investment in Investments:
            User_ID=investment[0]
            TotalInvestedByUser=investment[1]
            NewUserNode=UserNode(User_ID,TotalInvestedByUser,id_counter)#instantiates user node with the the total amount they have iinvested and their user_ID
            id_counter+=1
            RecommendationGraph.nodes[NewUserNode.id]=NewUserNode
            
        Investments=tblInvestmentsQuery.GetAllInvestments()#gets all investments made by all users (returns all investment records in tblInvestment)
        for Investment in Investments:#instantiates an edge between ever User and Stocks(stock node) that they have ever invested in, with the edge weigh being the quantity of shares they have purchased in the company
            User_ID=Investment[0]
            Company_ID=Investment[1]
            StockNodeId=RecommendationGraph.findStockNodeID(Company_ID)
            QuantityOfShares=Investment[2]
            UserNodeId=RecommendationGraph.findUserNodeID(User_ID)
            UserToStockEdge=Edge(UserNodeId,StockNodeId,weight=QuantityOfShares,edge_type="invested in")
            RecommendationGraph.edges.append(UserToStockEdge)
       
        return RecommendationGraph