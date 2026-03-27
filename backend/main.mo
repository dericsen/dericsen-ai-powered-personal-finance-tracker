import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Int "mo:core/Int";
import List "mo:core/List";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Data Types
  public type TransactionType = {
    #income;
    #expense;
  };

  public type Transaction = {
    id : Text;
    owner : Principal;
    transactionType : TransactionType;
    amount : Nat;
    category : Text;
    date : Int;
    notes : ?Text;
  };

  public type AggregatedData = {
    totalIncome : Nat;
    totalExpenses : Nat;
    netBalance : Int;
    expensesByCategory : [(Text, Nat)];
  };

  public type UserInsights = {
    predictedNextMonthExpenses : Nat;
    aggregatedData : AggregatedData;
    anomalyDetected : Bool;
  };

  public type TransactionInput = {
    transactionType : TransactionType;
    amount : Nat;
    category : Text;
    date : Int;
    notes : ?Text;
  };

  public type UserProfile = {
    name : Text;
    email : ?Text;
    createdAt : Int;
  };

  // Persistent Storage
  let transactions = Map.empty<Text, Transaction>();
  let userTransactionIds = Map.empty<Principal, List.List<Text>>();
  let userPredictions = Map.empty<Principal, Nat>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Transaction Management
  public shared ({ caller }) func addTransaction(input : TransactionInput) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Autorisasi gagal: Pengguna belum masuk");
    };

    let id = caller.toText() # ":" # Time.now().toText();
    let transaction : Transaction = {
      id;
      owner = caller;
      transactionType = input.transactionType;
      amount = input.amount;
      category = input.category;
      date = input.date;
      notes = input.notes;
    };

    transactions.add(id, transaction);

    let currentIds = switch (userTransactionIds.get(caller)) {
      case (null) { List.empty<Text>() };
      case (?ids) { ids };
    };

    let updatedIds = [id].concat(currentIds.toArray());
    userTransactionIds.add(caller, List.fromArray(updatedIds));

    id;
  };

  public shared ({ caller }) func deleteTransaction(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Autorisasi gagal: Pengguna belum masuk");
    };

    switch (transactions.get(id)) {
      case (null) { Runtime.trap("Transaksi tidak ditemukan") };
      case (?transaction) {
        if (transaction.owner != caller) {
          Runtime.trap("Autorisasi gagal: Anda tidak memiliki akses ke transaksi ini");
        };

        transactions.remove(id);

        let currentIds = switch (userTransactionIds.get(caller)) {
          case (null) { List.empty<Text>() };
          case (?ids) { ids };
        };
        let updatedIds = currentIds.filter(func(txId) { txId != id });
        userTransactionIds.add(caller, updatedIds);
      };
    };
  };

  public query ({ caller }) func getTransactions() : async [Transaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Autorisasi gagal: Pengguna belum masuk");
    };

    switch (userTransactionIds.get(caller)) {
      case (null) { [] };
      case (?ids) {
        let filteredIds = ids.filter(func(id) { transactions.containsKey(id) });
        let mappedArray = filteredIds.toArray().map(func(id) { transactions.get(id) });
        let txArray = mappedArray.map(func(tx) {
          switch (tx) {
            case (null) { Runtime.trap("Unexpected null transaction") };
            case (?transaction) { transaction };
          }
        });
        txArray;
      };
    };
  };

  func aggregateDataForUser(user : Principal) : AggregatedData {
    var totalIncome : Nat = 0;
    var totalExpenses : Nat = 0;
    let categoryMap = Map.empty<Text, Nat>();

    switch (userTransactionIds.get(user)) {
      case (null) {};
      case (?ids) {
        for (id in ids.values()) {
          switch (transactions.get(id)) {
            case (null) {};
            case (?tx) {
              switch (tx.transactionType) {
                case (#income) {
                  totalIncome += tx.amount;
                };
                case (#expense) {
                  totalExpenses += tx.amount;
                  let currentAmount = switch (categoryMap.get(tx.category)) {
                    case (null) { 0 };
                    case (?amt) { amt };
                  };
                  categoryMap.add(tx.category, currentAmount + tx.amount);
                };
              };
            };
          };
        };
      };
    };

    let expensesByCategory = categoryMap.entries().toArray();

    {
      totalIncome;
      totalExpenses;
      netBalance = totalIncome - totalExpenses;
      expensesByCategory;
    };
  };

  public query ({ caller }) func getAggregatedDataForMonth(month : ?Int, year : ?Int) : async AggregatedData {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Autorisasi gagal: Pengguna belum masuk");
    };

    aggregateDataForUser(caller);
  };

  func detectAnomalies(user : Principal) : Bool {
    let aggregatedData = aggregateDataForUser(user);
    var allExpenses = List.empty<Nat>();

    for ((_, amount) in aggregatedData.expensesByCategory.values()) {
      let updatedArray = [amount].concat(allExpenses.toArray());
      allExpenses := List.fromArray(updatedArray);
    };

    let expensesArray = allExpenses.toArray();
    if (expensesArray.size() < 3) { return false };

    false;
  };

  func predictNextMonthExpenses(user : Principal) : Nat {
    switch (userPredictions.get(user)) {
      case (?cachedPrediction) { cachedPrediction };
      case (null) {
        let aggregatedData = aggregateDataForUser(user);

        var totalMonths = 0;
        var totalExpenses = 0;
        for ((_, amount) in aggregatedData.expensesByCategory.values()) {
          totalMonths += 1;
          totalExpenses += amount;
        };

        if (totalMonths == 0) { return 0 };

        let predicted = totalExpenses / totalMonths;
        userPredictions.add(user, predicted);
        predicted;
      };
    };
  };

  public query ({ caller }) func getUserInsights() : async UserInsights {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Autorisasi gagal: Pengguna belum masuk");
    };

    let predicted = predictNextMonthExpenses(caller);
    let aggregated = aggregateDataForUser(caller);
    let hasAnomaly = detectAnomalies(caller);

    {
      predictedNextMonthExpenses = predicted;
      aggregatedData = aggregated;
      anomalyDetected = hasAnomaly;
    };
  };

  public shared ({ caller }) func clearAllData() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Autorisasi gagal: Pengguna belum masuk");
    };

    switch (userTransactionIds.get(caller)) {
      case (null) {};
      case (?ids) {
        for (id in ids.values()) {
          transactions.remove(id);
        };
      };
    };

    userTransactionIds.remove(caller);
    userPredictions.remove(caller);
    userProfiles.remove(caller);
  };

  public shared ({ caller }) func adminGetUserData(user : Principal) : async {
    transactions : [Transaction];
    profile : ?UserProfile;
  } {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Autorisasi gagal: Hanya admin yang dapat mengakses data pengguna lain");
    };

    let userTxs = switch (userTransactionIds.get(user)) {
      case (null) { [] };
      case (?ids) {
        let filteredIds = ids.filter(func(id) { transactions.containsKey(id) });
        let mappedArray = filteredIds.toArray().map(func(id) { transactions.get(id) });
        let txArray = mappedArray.map(func(tx) {
          switch (tx) {
            case (null) { Runtime.trap("Unexpected null transaction") };
            case (?transaction) { transaction };
          }
        });
        txArray;
      };
    };

    {
      transactions = userTxs;
      profile = userProfiles.get(user);
    };
  };
};
