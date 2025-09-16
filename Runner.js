const Child = require('./Child');

function main() {
    const obj = new Child();

    const csvData = obj.readFileData();
    const extractedData = new Array(csvData.length).fill(null).map(() => new Array(3));

    for (let i = 0; i < csvData.length; i++) {
        const otp = obj.extractOtp(csvData[i][0]);
        extractedData[i][0] = csvData[i][0];
        extractedData[i][1] = csvData[i][1];
        extractedData[i][2] = csvData[i][1]? otp: undefined;
    }

    obj.writeFile(extractedData);
}

main();
