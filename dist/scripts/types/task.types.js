export var TaskStatus;
(function (TaskStatus) {
    TaskStatus["Todo"] = "Todo";
    TaskStatus["InProgress"] = "InProgress";
    TaskStatus["Done"] = "Done";
    TaskStatus["Cancelled"] = "Cancelled";
})(TaskStatus || (TaskStatus = {}));
export var TaskPriority;
(function (TaskPriority) {
    TaskPriority["Low"] = "Low";
    TaskPriority["Medium"] = "Medium";
    TaskPriority["High"] = "High";
    TaskPriority["Critical"] = "Critical";
})(TaskPriority || (TaskPriority = {}));
