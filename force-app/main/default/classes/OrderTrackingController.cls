public without sharing class OrderTrackingController {
    @AuraEnabled(cacheable=true)
    public static OrderWrapper trackOrderDetails(String orderNumber) {
        OrderWrapper response = new OrderWrapper();
        
        List<Order> orders = [SELECT Id, Status, OrderNumber FROM Order WHERE OrderNumber = :orderNumber LIMIT 1];
        
        if (orders.isEmpty()) {
            response.message = 'Order not found';
            return response;
        }
        
        Order order = orders[0];
        response.orderStatus = order.Status;

        // Fetch tracking details if shipped
        if (order.Status == 'Shipped') {
            List<Order_Tracking__c> trackingList = [
                SELECT Id, Name, Tracking_Number__c, Carrier_Name__c, Warehouse_Address__c 
                FROM Order_Tracking__c 
                WHERE Order__c = :order.Id
            ];
            
            if (!trackingList.isEmpty()) {
                response.trackingList = trackingList;
            }else {
                response.trackingMessage = 'None';
            }
        } else {
            response.trackingMessage = 'None';
        }
        
        return response;
    }
    
    // @AuraEnabled
    // public static void createTrackingRecord(String orderId, String trackingNumber, String carrierName, String warehouseAddress) {
    //     Order_Tracking__c tracking = new Order_Tracking__c();
    //     tracking.Order__c = orderId;
    //     tracking.Tracking_Number__c = trackingNumber;
    //     tracking.Carrier_Name__c = carrierName;
    //     tracking.Warehouse_Address__c = warehouseAddress;
        
    //     insert tracking;
    // }
    
    public class OrderWrapper {
        @AuraEnabled public String orderStatus;
        @AuraEnabled public List<Order_Tracking__c> trackingList;
        @AuraEnabled public String trackingMessage;
        @AuraEnabled public String message;
    }
}