public without sharing class RandomNumberGenerator {
    @InvocableMethod(label='Generate Random Number' description='Generates a random number between the specified Min and Max values.')
    public static List<Integer> getRandomNumber(List<Integer> maxValues) {
        Integer max = maxValues[0]; // Get the first (and only) value from input
        Integer randomNum = (Integer) Math.floor(Math.random() * (max + 1)); // Convert Double to Integer
        return new List<Integer>{randomNum}; // Return as a list for Flow compatibility
    }
}