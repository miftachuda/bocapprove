'use strict';
const inquirer = require('inquirer');
var axios = require('axios');
var qs = require('qs');
var moment = require('moment');
let nowdate = moment().format("yyyy-MM-DD");
var username = "miftachul.huda";
var password = "@syncfunti0n11"
var delay = 2000;
const linkedom = require('linkedom')
require('colors')
var pilihan;
let rerun
const readlineSync = require('readline-sync');

async function getInput() {
    username = readlineSync.question('Input Username : ');
    password = readlineSync.question('Input Password : ', {
        hideEchoBack: true
    })
    // The typed text on screen is hidden by `*` (default).});

    // unit = await inquirer
    //     .prompt([
    //         {
    //             type: 'list',
    //             name: 'unit',
    //             message: 'Pilih unit yang di approve :',
    //             choices: ['002', '021', '022', '023', '024', '025', '041', 'All'],
    //             filter(val) {
    //                 return val;
    //             }
    //         }
    //     ])
    
}
async function callAxiosWithRetry(config, depth, failMassage) {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    try {
        return await axios(config)
    } catch (e) {
        console.log(failMassage.red)
        await wait(2 ** depth * 100);
        console.log("Retrying .. ".green + depth)
        return callAxiosWithRetry(config, depth + 1, failMassage);
    }
}

async function getRequestToken() {
    var config = {
        method: 'get',
        url: 'https://apps.pertamina.com/BOCPP-v2.0',
        headers: {
            'Host': 'apps.pertamina.com'
        }
    };
    let response = await callAxiosWithRetry(config, 0, "Failed Get Token")
    let dom = linkedom.parseHTML(response.data)
    let tokenbody = dom.window.document.querySelectorAll('[name=__RequestVerificationToken]').item(0).value;
    let cookieheader = response.headers['set-cookie'][0]
    let tokenheader = cookieheader.split("; ")[0]
    return { tokenbody, tokenheader };
}
async function getASPsession(tokenbody, tokenheader) {
    await getInput()
    var data = qs.stringify({
        'ApplicationName': '',
        'CompanyCode': '1010',
        'DomainName': 'pertamina',
        'GMTClient': '7',
        'Password': password,
        'Username': username,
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

    let response = await callAxiosWithRetry(config, 0, "Failed Get ASPSession")
    let asptoken = (function () {
        if (response.headers['set-cookie']) {
            return response.headers['set-cookie'][0].split("; ")[0]
        }
        return null;
    })()
    return asptoken;
}
async function getAllRecord(aspsession, unit, shift) {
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
        'columns[3][search][value]': '',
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

    let res = await callAxiosWithRetry(config, 0, "Failed Get Record")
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

    return await callAxiosWithRetry(config, 0, "Failed Approve")

}
async function main() {
    console.log("Starting... ", ``)
    var date = Date.now()
    let { tokenbody, tokenheader } = await getRequestToken();
    let aspsession = await getASPsession(tokenbody, tokenheader)
    if (aspsession != null) {
        console.log("Authentication Success".bgGreen)
        async function kick(){
            delay = await inquirer
        .prompt([
            {
                type: 'number',
                name: 'delay',
                message: 'Waktu delay antar approve dalam miliseconds:',
                filter(val) {
                    return val;
                }
            }
        ]).then((w) => {
            return w.delay
        })
         pilihan = await inquirer
        .prompt([
            {
                type: 'list',
                name: 'shift',
                message: 'Pilih shift diapprove :',
                choices: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'All'],
                filter(val) {
                    return val;
                },
            },
        ])
        let recordObj = await getAllRecord(aspsession).then((res) => {
            console.log(`${res.data.length} equipment records received`)
            if (pilihan.shift !== "All") {
                var newData = res.data.filter((item) => {
                    return item.shift === pilihan.shift
                })
                return newData
            } else {
                return res.data
            }
        })
        console.log(`${recordObj.length} equipment are going to approved`.bgWhite.black)
        for (const element of recordObj) {
            console.log(`Sending Approval`, `${element.equipment}`.green, `${element.shift}`.yellow)
            let toapprove = {
                "notes": "",
                "idEquipment": element.idEquipment,
                "idScheduleHistory": element.id
            }
            let json = JSON.stringify(toapprove)
            await approval(aspsession, json).then((x => {
                if (x.data.Message === "Access Denied") {
                    console.log(x.data.Message.red)
                } else {
                    console.log(x.data.Message.green)
                }

            }))
            console.log(`waiting ${delay} ms`.bgCyan)
            function sleep(ms) {
                return new Promise(resolve => setTimeout(resolve, ms));
            }
            await sleep(delay);

        }
        console.log(`Job Done, took only ${(Date.now() - date) / 1000} Seconds 😍`.blue)
        rerun = await inquirer
    .prompt([
        {
            type: 'list',
            name: 'choice',
            message: 'Rerun JOB ?:',
            choices: ['YES', 'NO'],
            filter(val) {
                return val;
            }
        }
    ]).then((w) => {
        return w.choice
    })
    if (rerun === "YES") {
        await kick()
        
    }
        }
        kick()
    
    }
    else {
        
        console.log("Problem With authentication".red)
        await main();
}

    
}
(async function () {
    console.log(`
    ██████╗░░█████╗░░█████╗░  ░░░░░░░░░░░░░░
    ██╔══██╗██╔══██╗██╔══██╗  ░░██╗░░░░██╗░░
    ██████╦╝██║░░██║██║░░╚═╝  ██████╗██████╗
    ██╔══██╗██║░░██║██║░░██╗  ╚═██╔═╝╚═██╔═╝
    ██████╦╝╚█████╔╝╚█████╔╝  ░░╚═╝░░░░╚═╝░░
    ╚═════╝░░╚════╝░░╚════╝░  ░░░░░░░░░░░░░░`.blue)
    console.log("Welcome to BOC ++ Approver")
    // username = readlineSync.question('Input Username : ');
    // password = readlineSync.question('Input Password : ', {
    //     hideEchoBack: true
    // })
    
    await main()
    
})()

