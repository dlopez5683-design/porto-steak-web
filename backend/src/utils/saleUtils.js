const roundMoney =
    value => {

        return Math.round(
            (
                Number(value) +
                Number.EPSILON
            ) * 100
        ) / 100;
    };


const generateSaleNumber =
    () => {

        const now =
            new Date();


        const pad =
            number =>
                String(number)
                    .padStart(2, '0');


        const date =
            `${now.getFullYear()}` +
            `${pad(now.getMonth() + 1)}` +
            `${pad(now.getDate())}`;


        const time =
            `${pad(now.getHours())}` +
            `${pad(now.getMinutes())}` +
            `${pad(now.getSeconds())}`;


        const random =
            Math.floor(
                100 +
                Math.random() * 900
            );


        return (
            `VENT-${date}-${time}-${random}`
        );
    };


module.exports = {
    roundMoney,
    generateSaleNumber
};