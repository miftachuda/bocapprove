var axios = require('axios');
const { JSDOM } = require('jsdom');
var qs = require('qs');
var moment = require('moment');
let nowdate = moment().format("yyyy-MM-DD");


async function getRequestToken() {
    var config = {
        method: 'get',
        url: 'https://apps.pertamina.com/BOCPP-v2.0',
        headers: {
            'Host': 'apps.pertamina.com'
        }
    };
    let response = await axios(config).catch(function (error) {
        console.log("failed get token");
        return error
    });
    let dom = new JSDOM(response.data)
    let tokenbody = dom.window.document.querySelectorAll('[name=__RequestVerificationToken]').item(0).value;
    let cookieheader = response.headers['set-cookie'][0]
    let tokenheader = cookieheader.split("; ")[0]
    return { tokenbody, tokenheader };
}
async function getASPsession(tokenbody, tokenheader) {

    var data = qs.stringify({
        'ApplicationName': '',
        'CompanyCode': '1010',
        'DomainName': 'pertamina',
        'GMTClient': '7',
        'Password': 'passwordbaru2021-5',
        'Username': 'aji.hidayat',
        '__RequestVerificationToken': tokenbody,
        'selectCC': '1010,pertamina'
    });
    var config = {
        method: 'post',
        url: 'https://apps.pertamina.com/BOCPP-v2.0/Login/Index',
        headers: {
            'sec-ch-ua': '" Not;A Brand";v="99", "Microsoft Edge";v="97", "Chromium";v="97"',
            'Accept': 'application/json, text/javascript, */*; q=0.01',
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'X-Requested-With': 'XMLHttpRequest',
            'sec-ch-ua-mobile': '?0',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/97.0.4692.71 Safari/537.36 Edg/97.0.1072.55',
            'sec-ch-ua-platform': '"Windows"',
            'Sec-Fetch-Site': 'same-origin',
            'Sec-Fetch-Mode': 'cors',
            'Sec-Fetch-Dest': 'empty',
            'cookie': tokenheader
        },
        data: data
    };

    let response = await axios(config).catch(function (error) {
        console.log("failed login to server");
        return error;
    });
    let asptoken = response.headers['set-cookie'][0].split("; ")[0]
    return asptoken;
}
async function getAllRecord(aspsession, unit) {
    var data = qs.stringify({
        'columns[0][data]': 'recordTimestamp',
        'columns[0][name]': '',
        'columns[0][orderable]': 'true',
        'columns[0][search][regex]': 'false',
        'columns[0][search][value]': '',
        'columns[0][searchable]': 'true',
        'columns[1][data]': 'ru',
        'columns[1][name]': '',
        'columns[1][orderable]': 'true',
        'columns[1][search][regex]': 'false',
        'columns[1][search][value]': '',
        'columns[1][searchable]': 'true',
        'columns[2][data]': 'area',
        'columns[2][name]': '',
        'columns[2][orderable]': 'true',
        'columns[2][search][regex]': 'false',
        'columns[2][search][value]': '',
        'columns[2][searchable]': 'true',
        'columns[3][data]': 'unit',
        'columns[3][name]': '',
        'columns[3][orderable]': 'true',
        'columns[3][search][regex]': 'false',
        'columns[3][search][value]': unit,
        'columns[3][searchable]': 'true',
        'columns[4][data]': 'equipment',
        'columns[4][name]': '',
        'columns[4][orderable]': 'true',
        'columns[4][search][regex]': 'false',
        'columns[4][search][value]': '',
        'columns[4][searchable]': 'true',
        'columns[5][data]': 'approved',
        'columns[5][name]': '',
        'columns[5][orderable]': 'true',
        'columns[5][search][regex]': 'false',
        'columns[5][search][value]': '',
        'columns[5][searchable]': 'true',
        'columns[6][data]': 'qrCode',
        'columns[6][name]': '',
        'columns[6][orderable]': 'false',
        'columns[6][search][regex]': 'false',
        'columns[6][search][value]': '',
        'columns[6][searchable]': 'true',
        'draw': '1',
        'length': '1000',
        'search[regex]': 'false',
        'search[value]': '',
        'start': '0'
    });
    var config = {
        method: 'post',
        url: `https://apps.pertamina.com/BOCPP-v2.0/Record/loadData/?bocpp=boc&dateFrom=${nowdate}&dateTo=${nowdate}`,
        headers: {
            'sec-ch-ua': '" Not;A Brand";v="99", "Microsoft Edge";v="97", "Chromium";v="97"',
            'Accept': 'application/json, text/javascript, */*; q=0.01',
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'X-Requested-With': 'XMLHttpRequest',
            'sec-ch-ua-mobile': '?0',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/97.0.4692.71 Safari/537.36 Edg/97.0.1072.55',
            'sec-ch-ua-platform': '"Windows"',
            'Sec-Fetch-Site': 'same-origin',
            'Sec-Fetch-Mode': 'cors',
            'Sec-Fetch-Dest': 'empty',
            'Host': 'apps.pertamina.com',
            'Cookie': aspsession
        },
        data: data
    };

    let res = await axios(config)
        .catch(function (error) {
            console.log("fail get all record");
            return "Error"
        });

    return res.data
}

async function approval(aspssesion, equipdata) {
    var config = {
        method: 'post',
        url: 'https://apps.pertamina.com/BOCPP-v2.0/Record/Approved/?bocpp=boc&',
        headers: {
            'sec-ch-ua': '" Not;A Brand";v="99", "Microsoft Edge";v="97", "Chromium";v="97"',
            'Accept': 'application/json, text/javascript, */*; q=0.01',
            'Content-Type': 'application/json;charset=UTF-8',
            'X-Requested-With': 'XMLHttpRequest',
            'sec-ch-ua-mobile': '?0',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/97.0.4692.71 Safari/537.36 Edg/97.0.1072.55',
            'sec-ch-ua-platform': '"Windows"',
            'Sec-Fetch-Site': 'same-origin',
            'Sec-Fetch-Mode': 'cors',
            'Sec-Fetch-Dest': 'empty',
            'Cookie': aspssesion
        },
        data: equipdata
    };

    return await axios(config)
        .catch(function (error) {
            console.log("succes send approval");
        });

}
async function main() {
    var datas = '{"notes" : "","idEquipment" : "a94a72c7-eaaf-4ae4-b759-eb11a52ac809","idScheduleHistory" : "da67499c-8fc3-49d6-a205-862b05a2793c"}';
    let data = await getRequestToken();
    let tokenbody = data.tokenbody
    let tokenheader = data.tokenheader
    let aspsession = await getASPsession(tokenbody, tokenheader)
    let recordObj = await getAllRecord(aspsession, "021").then((res) => {
        return res.data
    })
    recordObj.forEach(async (element) => {
        let toapprove = {
            "notes": "",
            "idEquipment": element.idEquipment,
            "idScheduleHistory": element.id
        }
        let json = JSON.stringify(toapprove)
        await approval(aspsession, json)

        setTimeout(() => {
            console.log("waiting 5 seconds")
        }, 5000)
    });

    setTimeout(() => { }, 800000)
}
main()

