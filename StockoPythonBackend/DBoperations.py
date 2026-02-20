
import sqlite3



class BaseSQL():
    #define these variables to connect to db
    def __init__(self,tableName=None):
        
        self._DRIVER_NAME='SQL SERVER'
        self._SERVER_NAME='Ovi_Laptop\MSSQLSERVER01'
        self._DATABASE_NAME='Stocko'
        self.tableName=tableName
        self._connection_string=f"""
            DRIVER={{{self._DRIVER_NAME}}};
            SERVER={self._SERVER_NAME};
            DATABASE={self._DATABASE_NAME};
            Trust_Connection=yes;
            """
    #purpose:to start db Connection which is necessary to run SQL query
    def StartDBConnection(self):
        connection=sqlite3.connect('../StockoDB/Stocko.db')
        cursor = connection.cursor()
        return connection,cursor
    #purpose:Insert a new record into any table with data={columnToInsert:valuesToInsert}
    def Insert(self,data):
        try:
            columns=list(data.keys())
            columns=', '.join(columns)
            # print(columns)
            values=list(data.values())
            values=[f"'{value}'" if isinstance(value, str) else str(value) for value in values]
            # print(values)
            values=', '.join(values)
            # print(values)
            connection,cursor=self.StartDBConnection()
            
            query = f"""
            INSERT INTO {self.tableName} ({columns}) VALUES ({values});
            """
            # print(query)
            
            cursor.execute(query)
            connection.commit()
            cursor.close()
            connection.close()
        except:return None
    #purpose:Insert many records into any table with data=[{columnToInset:valuesToInsert,...},{columnToInset:valuesToInsert,...},....]
    def InsertMany(self,data):
        try:
            columns=list(data[0].keys())
            columns=', '.join(columns)
            values=[tuple(dictionary.values()) for dictionary in data]
            connection,cursor=self.StartDBConnection()
            query = f"""
            INSERT INTO {self.tableName} ({columns}) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?);
            """
            cursor.executemany(query,values)
            connection.commit()
            cursor.close()
            connection.close()
        except:return None
    #purpose:Update 1 record in any table where the Company_ID is equal to the value specified by the parameter and  where data={columnTOcheck:expectedColumnValue,columnToUpdate:value to update column with}
    def UpdateOne(self,data,Company_ID):
        try:
            columns=list(data.keys())
            columnToUpdate=columns[1]
            columnCondition=columns[0]
            values=tuple(list(data.values())[::-1]) 
            connection,cursor=self.StartDBConnection()
            query = f"""
            UPDATE {self.tableName} SET {columnToUpdate}=? WHERE {columnCondition}=? AND Company_ID={Company_ID} ;
            """
            print(query)
            cursor.execute(query,values)
            connection.commit()
            cursor.close()
            connection.close()
        except:return None
    #purpose:Update many records where the Companu_ID is equal to the value specified by the parameter and where 
    # data=[{columnTOcheck:expectedColumnValue,columnToUpdate:value to update column with},{columnTOcheck:expectedColumnValue,columnToUpdate:value to update column with},....]

    def UpdateMany(self,data,Company_ID):
        try:
            columns=list(data[0].keys())
            columnToUpdate=columns[1]
            columnCondition=columns[0]
            values=[tuple(list(dictionary.values())[::-1]) for dictionary in data]
            # print(values)
            connection,cursor=self.StartDBConnection()
            query = f"""
            UPDATE {self.tableName} SET {columnToUpdate}=? WHERE {columnCondition}=? AND Company_ID={Company_ID} ;
            """
            #print(query)
            cursor.executemany(query,values)
            connection.commit()
            cursor.close()
            connection.close()
        except:return None
class tblBasicStockDataSQL(BaseSQL): 
    def __init__(self):
        super().__init__("tblBasicStockData")
    #purpose:returns all data in tblBasicStockData Where the Symbol is equal to the argument Ticker and Date is between Start Date and End Date(makes use of cross-table parameterized SQL)
    def GetCompanyData(self,Ticker,startDate,endDate):
        try:
            connection,cursor=self.StartDBConnection()
            query = f"""
            SELECT  tblBasicStockData.* FROM tblBasicStockData INNER JOIN tblsp500companies ON {self.tableName}.Company_ID = tblsp500companies.Company_ID
            WHERE tblsp500companies.Symbol='{Ticker}' AND Date>='{startDate}' AND Date<='{endDate}' AND tblBasicStockData.Company_ID=tblsp500companies.Company_ID
            
            """
            cursor.execute(query)
            result=cursor.fetchall()
            cursor.close()
            connection.close()
            return result
        except:return None
    #purpose:returns all records in tblBasicStockData where Date is between startDate and endDate inclusive and Company_ID is equal to the value specified by the argument.
    def GetCompanyPriceDataCompany_ID(self,Company_ID,startDate,endDate):
        try:
            connection,cursor=self.StartDBConnection()
            query = f"""
            SELECT  * FROM tblBasicStockData 
            WHERE Date>='{startDate}' AND Date<='{endDate}'AND Company_ID={Company_ID}
            ORDER BY Date DESC
            """
            cursor.execute(query)
            result=cursor.fetchall()
            cursor.close()
            connection.close()
            return result
        except:return None
    #purpose: to return the Date ciolum value of the record 30 records prior to the latest in tblBasicStockData where Company_ID is equal to the valu specified by the startDate
    def Get30daysbackdate(self,Company_ID,startDate):
        try:
            connection,cursor=self.StartDBConnection()
            query = f"""
            SELECT MIN(Date) AS OldestDate
            FROM(
            SELECT  Date FROM tblBasicStockData
            WHERE Company_ID={Company_ID} AND Date<='{startDate}' ORDER BY Date DESC 
            LIMIT 30
            )AS Subquery;
            """
            #tblBasicStockData.* TO SELECT ALL COLUMNS FROM tblBasicStockData
            # print(query)
            cursor.execute(query)
            result=cursor.fetchall()
            cursor.close()
            connection.close()
            return result
        except:return None
    #purpose:to return records from tblBasicStockData where Symbol is equal to Ticker and is the most recent 2 days records.
    def Get2daysdataSymbol(self,Ticker):
        try:
            connection,cursor=self.StartDBConnection()
            query=f"""
            SELECT tblBasicStockData.* FROM {self.tableName},tblsp500companies WHERE tblBasicStockData.Company_ID=tblsp500companies.Company_ID AND tblsp500companies.Symbol='{Ticker}'
            ORDER BY Date DESC LIMIT 2
            """
            cursor.execute(query)
            result=cursor.fetchall()
            cursor.close()
            connection.close()
            return result
        except:return None
    #purpose:to return Sentiment of the newest record(by Date) in tblBasicStockData where Company_ID is equal to value specified by it's argument 
    def GetNewsSentiment(self,Company_ID):
        try:
            connection,cursor=self.StartDBConnection()
            query=f"""
            SELECT (Sentiment) FROM {self.tableName} WHERE tblBasicStockData.Company_ID={Company_ID}
            ORDER BY Date DESC LIMIT 1
            """
            cursor.execute(query)
            result=cursor.fetchall()
            cursor.close()
            connection.close()
            return int(result[0][0])
        except:return None


class tblsp500CompaniesSQL(BaseSQL):
    def __init__(self):
        super().__init__("tblsp500companies")
    #purpose: to return all unique Industry values in Industry Column in tblsp500companies
    def GetAllIndustries(self):
        try:
            connection,cursor=self.StartDBConnection()
            query = f"""
            SELECT DISTINCT Industry FROM tblsp500Companies 
            """
            #tblBasicStockData.* TO SELECT ALL COLUMNS FROM tblBasicStockData
            # print(query)
            cursor.execute(query)
            result=cursor.fetchall()
            cursor.close()
            connection.close()
            return result
        except:return None 
    #purpose: to return the Company_ID of the record where Symbol is equal to it's argument 
    def SelectCompanyID(self,Ticker):
        try:
            connection,cursor=self.StartDBConnection()
            query = f"""
            SELECT  (Company_ID) FROM tblsp500Companies
            WHERE Symbol='{Ticker}'
            """
            cursor.execute(query)
            result=cursor.fetchone()[0]
            cursor.close()
            connection.close()
            return result
        except:return None 
    #purpose: to return all the list of Company_IDs and Symbols in tblsp500companies
    def GetCompanyList(self):
        try:
            connection,cursor=self.StartDBConnection() 
            query = f"""
            SELECT Company_ID, Symbol FROM tblsp500Companies ORDER BY Company_ID
            """
            cursor.execute(query)
            result=cursor.fetchall()
            
            cursor.close()
            connection.close()
            return result
        except:return None
    #purpose:returns record in tblsp500companies where Company_ID is equal to it's argument
    def GetCompanyBasicData(self,Company_ID):
        try:
            connection,cursor=self.StartDBConnection() 
            query=f"""
            SELECT * FROM tblsp500companies WHERE Company_ID={Company_ID}
            """
            cursor.execute(query)
            result=cursor.fetchall()
            
            cursor.close()
            connection.close()
            return result
        except:return None 
    #purpose:returns Symbol and Shortname of a company in tblsp500companies where Company_ID is equal to any of the values specified in the list stocks
    def GetSymbolofStock_Many(self,Stocks):
        try:
            connection,cursor=self.StartDBConnection() 
            Stocks_Formatted=[str(stock)for stock in Stocks]
            Stocks_Formatted=",".join(Stocks_Formatted)#convert list of Company_ID into string as required by SQL query 
            query=f"""
            SELECT Symbol,Shortname FROM tblsp500companies
            WHERE Company_ID IN ({Stocks_Formatted}) ORDER BY Company_ID;
            """
            cursor.execute(query)
            result=cursor.fetchall()
            cursor.close()
            connection.close()
            return result
        except:return None 
    #purpose:returns Symbol of Company from tblsp500Companies wher Company_ID is equal to the value specified by it's argument 
    def GetStockSymbolFromCompanyID(self,Company_ID):
        try:
            connection,cursor=self.StartDBConnection()
            query = f"""
            SELECT  (Symbol) FROM tblsp500Companies
            WHERE Company_ID='{Company_ID}'
            """
            cursor.execute(query)
            result=cursor.fetchone()[0]
            cursor.close()
            connection.close()
            return result
        except:return None 


class tblInvestmentsSQL(BaseSQL):
    def __init__(self):
        super().__init__("tblInvestments")
    #purpose:returns all Investment records in tblInvestments 
    def GetAllInvestments(self):
        try:
            connection,cursor=self.StartDBConnection() 
            query=f"""
            SELECT * FROM tblInvestments ORDER BY User_ID
            """
            cursor.execute(query)
            result=cursor.fetchall()
            
            cursor.close()
            connection.close()
            return result
        except:return None 
    #purpose: returns Sum of the values in InvestmentAmount column of tblInvestments where User_ID is equal to the value specified by the argument
    # (this is mainly to get the total portfolio net-worth of a user)
    def GetTotalAmountInvestedByUser(self,User_ID):
        try:
            connection,cursor=self.StartDBConnection() 
            query=f"""
            SELECT SUM(InvestmentAmount) FROM tblInvestments WHERE User_ID={User_ID}
            """
            cursor.execute(query)
            result=cursor.fetchall()
            
            cursor.close()
            connection.close()
            return result[0][0]
        except:return None 
    #purpose: returns Sum of the values in InvestmentAmount column of tblInvestments for different users based on different User_IDs
    #(this is mainly to get the total portfolio net-worth of all  the individuval users at once)
    #makes use of aggregate SQL
    def GetTotalAmountInvestedByUsers(self):
        try:
            connection,cursor=self.StartDBConnection() 
            query=f"""
            SELECT User_ID,SUM(InvestmentAmount) FROM tblInvestments GROUP BY User_ID ORDER BY User_ID
            """
            cursor.execute(query)
            result=cursor.fetchall()
            
            cursor.close()
            connection.close()
            return result
        except:return None
    #purpose:returns count of the total amount of records in tblInvestments (the count will indicate how many different stocks a user has invested in)
    #where Email is equal to it's argument 
    def GetCountOfInvestmentsOfUser_ByEmail(self,Email):
        try:   
            print(Email) 
            connection,cursor=self.StartDBConnection() 
            query=f"""
            SELECT COUNT(*) FROM tblAccounts,tblInvestments
            WHERE Email='{Email}' AND tblAccounts.User_ID=tblInvestments.User_ID;
            """
            cursor.execute(query)
            result=cursor.fetchall()
            
            cursor.close()
            connection.close()
            print(result)
            return result[0][0]
        except:
            return None
    #purpose:get's all Investment records from tblInvestments where User_ID is equal to the value specified by it's argument
    #to get all investments of a User
    def GetStocksInvestedByUser_ByUserID(self,User_ID):
        try:
            connection,cursor=self.StartDBConnection() 
            query=f"""
            SELECT Company_ID FROM tblInvestments
            WHERE User_ID={User_ID} ORDER BY Company_ID;
            """
            cursor.execute(query)
            result=cursor.fetchall()
            result=[x[0] for x in result]
            cursor.close()
            connection.close()
            return result
        except:
            return None
class tblAccountsSQL(BaseSQL):
    def __init__(self):
        super().__init__("tblAccounts")
   #purpose:to User_ID from tblAccounts where Email is equla to the value specified by the email parameter
    def GetUserID_FromEmail(self,email):
        try:
            connection,cursor=self.StartDBConnection()
            query = f"""
            SELECT User_ID FROM tblAccounts WHERE Email='{email}';
            """
        
            cursor.execute(query)
            result=cursor.fetchone()
            cursor.close()
            connection.close()
            return int(result[0])
        except:
            return None
        

