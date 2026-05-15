public without sharing class DeliveryDateController {

    @AuraEnabled(cacheable=true)
    public static OrderSummary getOrderDetails(String orderSummaryId) {
        // Fetch active order
        List<OrderSummary> orders = [SELECT Id, Preferred_Delivery_Date__c, Preferred_Delivery_Time__c 
                              FROM OrderSummary WHERE Id = :orderSummaryId LIMIT 1];
        if (!orders.isEmpty()) {
            return orders[0];
        }
        return null;
    }

    @AuraEnabled
    public static void saveDeliveryDetails(Id orderId, Date deliveryDate, String deliveryTime) {
        if (orderId == null) {
            throw new AuraHandledException('Invalid Order ID');
        }

        OrderSummary newOrder = [SELECT Id, Preferred_Delivery_Date__c, Preferred_Delivery_Time__c FROM OrderSummary WHERE Id = :orderId LIMIT 1];

        newOrder.Preferred_Delivery_Date__c = deliveryDate;
        newOrder.Preferred_Delivery_Time__c = deliveryTime;
        update newOrder;
    }
}