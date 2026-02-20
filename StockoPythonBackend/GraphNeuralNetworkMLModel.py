from torch_geometric.nn import GCNConv#import Graph convolutional Newtwork as this is needed for the graph neural network
import torch #import torch library to define and train the ML model
import GraphNetwork as GN #import the Graph Network file to get access to the Graph and Edge and Node classes
import DBoperations as db#import the dboperations file to get access to the SQL classes

class RecommendationGNN(torch.nn.Module):#instantiate Graph Neural Network ML mdoel
    OFFSET_NODES_INDEX_FROM_MODEL=1 #Create a Static OFFSET Attribute which indicates the offset between node indexes coming out of the machine learnign model and the actual node index in the recommendation Graph
    def __init__(self, input_dim, hidden_dim, output_dim):
        super().__init__()
        self.conv1 = GCNConv(input_dim, hidden_dim)#Add first layer of the Graph neural network a GCN layer (graph convolutional network layer) and specify the dimentsions of the input and output vector to the layer
        self.conv2 = GCNConv(hidden_dim, output_dim)#second layer is the same as the first layer
    # is the method that defines the operations that need to be done during a single iteration of message passing
    def forward(self, data): 
        x, edge_index = data.x, data.edge_index
        x = self.conv1(x, edge_index)
        x = torch.relu(x)
        x = self.conv2(x, edge_index)
        return x
    #purpose:is to sample negative edges (edges that do not already exist in the graph) by first finding all possible negative edges then returning a random negative edge
    def sample_negative_edges(data, num_neg_samples=None):
        
        edge_index = data.edge_index
        num_nodes = data.num_nodes
        
        # If num_neg_samples is not provided, match the number of positive edges
        num_pos_edges = edge_index.size(1)
        if num_neg_samples is None:
            num_neg_samples = num_pos_edges

        # Create a set of all possible edges
        all_possible_edges = torch.combinations(torch.arange(num_nodes), r=2).T  # Shape: [2, num_possible_edges]

        # Remove positive edges from all possible edges
        positive_edges = set(map(tuple, edge_index.T.tolist()))
        negative_edges = [tuple(edge) for edge in all_possible_edges.T.tolist() if tuple(edge) not in positive_edges]
        
        # Randomly sample negative edges
        negative_edges = torch.tensor(negative_edges)#conver to torch
        sampled_indices = torch.randint(0, negative_edges.size(0), (num_neg_samples,))# this is to get a random negative edge 
        neg_edge_index = negative_edges[sampled_indices].T#this is to get the random negative edges Index

        return neg_edge_index
    #purpose:this function computes the loss/error of the ML model by using the model to predict the likely hood of the already exisiting edges and the likely hood of the non-existent edges then using a binary cross-entropy loss function that is applied on to the likelyhood predicted vs the actual 0 or 1 the loss is calcualted for that iteration of training and accordingly weights in netwrok can be adjusted to produce a more accurate model
    def compute_loss(out, data):
        edge_index = data.edge_index  # Positive edges
        neg_edge_index = RecommendationGNN.sample_negative_edges(data)  # Negative edges
        
        # find likelyhood for positive and negative edges according to model
        pos_scores = torch.sum(out[edge_index[0]] * out[edge_index[1]], dim=1)
        neg_scores = torch.sum(out[neg_edge_index[0]] * out[neg_edge_index[1]], dim=1)

        # Labels for positive (1) and negative edges (0)
        labels = torch.cat([torch.ones(pos_scores.size(0)), torch.zeros(neg_scores.size(0))])
        scores = torch.cat([pos_scores, neg_scores])

        # Binary cross-entropy loss is applied to the liklyhood for the positve and negative edges compared with their actual values
        return torch.nn.functional.binary_cross_entropy_with_logits(scores, labels)
    #pupose:this function is used to train the model, by converting the graph object that it 
    # takes as an argument into a pytorch geometric Data object then defines the model by creating
    #  an object of this class Recommendation GNN initialises an ADAM oprimizer and a training loop for a 100 epochs 
    # where the model is used to first make prdctions on the data then the loss function computes the loss and based 
    # on that the backward function is called to do back-prop and update the weights adn then the same process is 
    # repeated for a 100 epochs and then the model is saved 
    def train_model(graph):
        data = graph.graph_to_pytorch_geometric_data()
        model = RecommendationGNN(input_dim=data.num_features, hidden_dim=64, output_dim=32)

        # Training loop
        optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
        for epoch in range(100):
            
            optimizer.zero_grad()
            out = model(data)   
            # Define your loss (e.g., user-stock link prediction)
            loss = RecommendationGNN.compute_loss(out, data)
            loss.backward()
            optimizer.step()
       
    
        torch.save(out, "./node_embeddings.pth")
        return out
    #purpose: of this fucntion is to get stock recommendations for a particualr User_ID from the Recommendation Graph it takes as an argument
    #it first loads the ML model file also get's a list of stocks that the user has already invested in to avoid duplicating and recommending stock that the user has already investesd in
    #in the model file the node embedding for the user is found and for all the different stocks then the embedding are dot-producted to get the likelyHood of an edge forming between them 
    #the liklihoods are ranked from highes to lowest and the edges between stocks that the user already has are filtered and from the remaining list the 5 highest edge liklihoods are selected
    def get_Recommendations(RecommendationGraph,UserID):
        MAXCOMPANY_ID=501
       
        out=torch.load("./node_embeddings.pth")
       
        userInvestments=db.tblInvestmentsSQL().GetStocksInvestedByUser_ByUserID(UserID)#get all usr investments from db
   
        user_nodeid=RecommendationGraph.findUserNodeID(UserID)#find the Node id of the User's User Node in the graph
      
        user_embedding = out[user_nodeid-RecommendationGNN.OFFSET_NODES_INDEX_FROM_MODEL]#extract the user node embedding from the lsit of node embeddings


        firstStockNodeindex=RecommendationGraph.findStockNodeID(1)-1#get the fist stock nodes embedding in the embeddings list
        lastStockNodeindex=firstStockNodeindex+MAXCOMPANY_ID-1#get the last stock nodes embedding in the embeddings list
        stock_embeddings = out[firstStockNodeindex:lastStockNodeindex+1]#extract all the stock(company) node embeddings from embeddings
        similarity_scores = torch.matmul(stock_embeddings, user_embedding)#calcualte the dot-product of all the stock-embeddings with the user embedding
        top_stocks = torch.argsort(similarity_scores, descending=True)#sort the likelihoods calcualted above
        top_stocks=[stock+1 for stock in top_stocks.tolist()]#have to convert the stocks company ID in the top_stocks tensor to list and then add 1 as the company Id index in the website starts at 1 but in the array starts at 0
        filtered_top_stocks=list(filter(lambda x:x not in userInvestments,top_stocks))#have to remove stock recommendations that the user has already invested in using filter
        top_5_stocks=filtered_top_stocks[:5]#for the website we will need to only respond with top 5 recommendations so we take the first 5 fromt he list
        top_5_stocks_symbol=db.tblsp500CompaniesSQL().GetSymbolofStock_Many(top_5_stocks)
        
        top_5_stocks_symbol=[{"Symbol":stock[0],"Name":stock[1]} for stock in top_5_stocks_symbol]
        
    
        
        return top_5_stocks_symbol
