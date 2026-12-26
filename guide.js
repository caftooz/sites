/* Chapters are sequential. Every SQL block uses the same demonstration schema. */
const chapters=[
 ['Как разобрать CSV','Пример · Один чек, две позиции, пять игрушек',()=>`
 <p>Разберём учебный пример с продажей игрушек. В первой строке CSV покупатель оплатил два разных товара одним чеком. Сам файл для чтения разбора не нужен.</p>
 <div class="receipt">
 <div class="cardhead"><strong>Радуга</strong><span>16.10.2024 · 13:30</span></div>
 <div><b>А · Набор юного доктора</b><div class="cardhead"><span>3 × 990 ₽ · скидка 12 %</span><strong>2 613,60 ₽</strong></div></div>
 <div><b>Б · Машинка</b><div class="cardhead"><span>2 × 1 777 ₽ · скидка 10 %</span><strong>3 198,60 ₽</strong></div></div>
 <div class="cardhead"><b>Итого</b><strong>5 812,20 ₽</strong></div>
 </div>
 <p><b>Продажа</b> — весь чек. <b>Позиция</b> — одна строка чека с товаром, ценой и количеством. В первой позиции три одинаковых набора. Поэтому позиций две, а игрушек пять.</p>
 <h3>Как это выглядит в файле</h3>
 <p>Первые девять столбцов относятся ко всему чеку. Дальше идут четыре одинаковых набора полей с буквами А, Б, В, Г. В нашем чеке заполнены только А и Б. В и Г пропускаем.</p>
 <h3>Как разложить это по таблицам</h3>
 <p>Дадим чеку условный номер 17. Запишем дату и время один раз в таблицу продаж <code>Sale</code>. В таблице позиций <code>SaleItem</code> повторим номер 17 у обоих товаров.</p>
 ${grid(['Чек','Строка','Товар','Штук'],[['17','1','Набор','3'],['17','2','Машинка','2']])}
 <p>Если в другом чеке тоже есть машинка, её название хранится в справочнике товаров один раз. В позиции остаются код товара, количество, цена на момент покупки и скидка.</p>
 ${tip('Главная идея','Один и тот же номер чека связывает покупку с её позициями. Благодаря этому мы сможем восстановить чек и посчитать выручку, не удваивая продажи.')}
 <h3>Как начать с любым CSV</h3>
 <p>Прочитай условие и заголовки. Определи, что означает одна строка. В магазине это может быть чек, в библиотеке — выдача книг, в сервисе — заказ на ремонт. Проверь, не занимает ли одна операция несколько строк. Если занимает, ищи общий номер операции.</p>
 <p>Выпиши, кто участвует в операции, что к ней относится и какие сведения повторяются. Например, у заказа на ремонт есть клиент, дата и несколько услуг. Тогда вместо продажи и товаров получатся заказ и его услуги. Если каждая услуга уже записана отдельной строкой, разворачивать блоки А–Г не нужно.</p>
 <p>Сверь правила удаления дублей, фильтры, даты, пороги и формулы именно с выданным условием. Одинаковые на вид записи могут быть разными операциями.</p>
 <h3>Порядок работы в примере с игрушками</h3>
 <ol><li>Загрузить исходный файл в промежуточную таблицу Stage.</li><li>Убрать полные копии строк, привести значения к одному виду, развернуть блоки товаров.</li><li>Создать таблицы в третьей нормальной форме и перенести данные по ключам.</li><li>Собрать чек обратно и проверить числа.</li><li>Составить сводку по разделам.</li><li>Найти три магазина по заданным условиям.</li><li>Добавить пробный чек, изменить скидку, отменить изменения.</li></ol>
 <p>Для повторения запросов за компьютером нужны SQL Server, SSMS и файл из примера 060. Все контрольные числа и названия столбцов ниже относятся только к нему.</p>`],
 ['Импорт в SSMS','От файла до первой таблицы',()=>`
 <p>SQL Server хранит данные. SSMS — программа, в которой ты подключаешься к серверу и даёшь ему команды. Сначала создай пустую базу для тренировки.</p>
 <h3>Подключись к серверу</h3>
 <ol><li>Распакуй архив. Найди файл с расширением <code>.csv</code>. Открой его для просмотра в Блокноте. Изменять файл не нужно.</li>
 <li>Запусти SSMS. Выбери <b>Database Engine</b> («Ядро СУБД»). Укажи имя установленного экземпляра. Для локального SQL Server Express это часто <code>.\\SQLEXPRESS</code>. Если у тебя другой экземпляр, используй его имя.</li>
 <li>Для учебного сервера с доступом через Windows выбери <b>Windows Authentication</b> и нажми <b>Connect</b>.</li>
 <li>Слева в «Обозревателе объектов» нажми правой кнопкой на <b>Базы данных / Databases</b>. Выбери <b>Создать базу данных / New Database</b>. Введи <code>ToyExam</code> и нажми OK.</li></ol>
 <h3>Импортируй все поля как текст</h3>
 <p>Промежуточная таблица <code>Stage</code> повторяет CSV. Если сделать скидку числом сразу, мастер может остановиться на слове «нет». Поэтому типы назначим после очистки.</p>
 <ol><li>Правой кнопкой по <b>ToyExam</b>, затем <b>Задачи / Tasks</b> и <b>Импорт данных / Import Data</b>. Если пункта нет, найди в меню «Пуск» SQL Server Import and Export Wizard, если он установлен.</li>
 <li>В источнике выбери <b>Flat File Source</b> и укажи CSV. Формат — Delimited. Укажи кодовую страницу <b>65001 (UTF-8)</b>. Если поле неактивно, сними флажок Unicode, чтобы выбрать кодовую страницу.</li>
 <li>Отметь, что первая строка содержит имена столбцов. В Columns выбери разделитель полей <b>точка с запятой</b> и строк <b>{CR}{LF}</b>. В Preview должны быть 29 столбцов, от ДатаПродажи до ЦенаРуб_Г. Запятая в названии игрушки остаётся внутри поля.</li>
 <li>На вкладке Advanced проверь длину входных текстовых полей. Для этого файла достаточно ширины 150. Проверь кириллицу в Preview.</li>
 <li>В назначении выбери доступный поставщик SQL Server, например Microsoft OLE DB Driver for SQL Server. Укажи тот же сервер и базу <b>ToyExam</b>.</li>
 <li>На странице выбора таблиц задай назначение <code>[dbo].[Stage]</code>. В Edit Mappings проверь 29 полей, тип <code>nvarchar</code>, размер 150 и разрешение NULL для пустых блоков. Запусти Run immediately и Finish.</li></ol>
 <h3>Выполни первый запрос</h3>
 <p>Выбери ToyExam и нажми <b>Создать запрос / New Query</b>. Вставь блок ниже. Выдели его целиком и нажми <b>F5</b>. Без выделения SSMS попытается выполнить всё окно. Результаты будут внизу.</p>
 ${sql(`USE ToyExam;
GO
SELECT DB_NAME() AS CurrentDB;
SELECT TOP (3) * FROM dbo.Stage;
SELECT COUNT(*) AS SourceRows FROM dbo.Stage;`)}
 <p><code>USE</code> выбирает базу, <code>GO</code> отделяет пакеты команд. <code>SELECT</code> показывает данные, <code>FROM</code> задаёт таблицу, <code>TOP (3)</code> ограничивает показ тремя строками без гарантии порядка. <code>COUNT(*)</code> считает строки.</p>
 ${tip('Проверь результат','База ToyExam, 20 000 строк, заголовок не попал в данные. Если в одной ячейке видна целая строка с точками с запятой, проверь разделитель.')}
 <h3>Убери полные дубли</h3>
 <p>Две продажи одного человека в один день могут быть разными. Сравниваем все 29 полей. <code>DISTINCT</code> оставляет одну копию, <code>INTO</code> создаёт новую таблицу. Stage остаётся для сверки.</p>
 ${sql(`SELECT DISTINCT *
INTO dbo.CleanRows
FROM dbo.Stage;
GO
ALTER TABLE dbo.CleanRows
ADD SaleId int IDENTITY(1,1) PRIMARY KEY;
GO
SELECT COUNT(*) AS Sales,
  (SELECT COUNT(*) FROM dbo.Stage) - COUNT(*) AS Copies
FROM dbo.CleanRows;`)}
 <p>Получится 19 440 продаж и 560 лишних копий. Номер SaleId добавили <b>после</b> удаления дублей. Если пронумеровать исходные строки заранее и сравнить вместе с номером, все они окажутся разными.</p>
 ${tip('Как запускать следующие главы','Оставайся в ToyExam. Выполняй блоки по порядку. Команды создания и загрузки запускай один раз в пустой учебной базе. Если объект уже существует, сначала проверь его содержимое. Простые SELECT можно повторять.')}
 `],
 ['Очистка и разбор','Из четырёх блоков в строки товаров',()=>`
 <p>Сначала отделим общие сведения о продаже. Для них сделаем рабочую таблицу <code>SrcSale</code>. Для товаров во второй части шага создадим <code>SrcItem</code>.</p>
 <h3>Приведи одинаковые значения к одной записи</h3>
 <p>В файле встречаются «г. Люберцы», «г.Люберцы» и «ЛЮБЕРЦЫ». Одним вызовом <code>UPPER</code> переведём текст в верхний регистр, а <code>LTRIM</code> и <code>RTRIM</code> уберут пробелы по краям. Для повторных пробелов напишем функцию и будем вызывать её как обычную команду.</p>
 ${sql(`GO
CREATE FUNCTION dbo.CleanText(@s nvarchar(150))
RETURNS nvarchar(150)
AS
BEGIN
  SET @s = UPPER(LTRIM(RTRIM(@s)));
  WHILE CHARINDEX(N'  ', @s) > 0
    SET @s = REPLACE(@s, N'  ', N' ');
  RETURN NULLIF(@s, N'');
END;
GO
SELECT dbo.CleanText(N'  В  работе ') AS Example;`)}
 <p>Функция вернёт «В РАБОТЕ». Буква N перед кавычками обозначает строку Unicode. <code>NULLIF</code> превращает пустой текст в NULL. Приставку «г.» уберём только в начале названия города.</p>
 ${sql(`SELECT SaleId,
  COALESCE(TRY_CONVERT(date, ДатаПродажи, 23),
           TRY_CONVERT(date, ДатаПродажи, 104)) AS SaleDate,
  TRY_CONVERT(time(0), ВремяПродажи) AS SaleTime,
  CASE WHEN LEFT(g.CityName, 2) = N'Г.'
       THEN LTRIM(SUBSTRING(g.CityName, 3, 150))
       ELSE g.CityName END AS CityName,
  dbo.CleanText(Заказчик) AS CustomerName,
  dbo.CleanText(ТорговаяТочка) AS StoreName,
  dbo.CleanText(АдресМагазина) AS StoreAddress,
  dbo.CleanText(Кассир) AS CashierName,
  dbo.CleanText(Оплата) AS PaymentName,
  dbo.CleanText(Состояние) AS StatusName
INTO dbo.SrcSale
FROM dbo.CleanRows
CROSS APPLY (VALUES (dbo.CleanText(ГородПокупателя)))
  g(CityName);
GO
SELECT StatusName, COUNT(*) AS Sales
FROM dbo.SrcSale GROUP BY StatusName;`)}
 <p><code>TRY_CONVERT</code> пробует прочитать дату. Стиль 23 — год-месяц-день, 104 — день.месяц.год. Если первый способ вернул NULL, <code>COALESCE</code> берёт результат второго. Так обе записи даты получат тип DATE.</p>
 ${grid(['Состояние','Продаж'],[['Завершено','16 464'],['Отменено','1 534'],['В работе','1 442']])}
 <h3>Разверни позиции</h3>
 <p>Представь, что для каждого чека ты вручную выписываешь четыре строки с номерами от 1 до 4. <code>VALUES</code> создаёт эти строки, <code>CROSS APPLY</code> повторяет действие для каждого чека. Буква r обозначает текущий чек, v — получившуюся позицию. Пустые блоки отбрасываем.</p>
 ${sql(`SELECT r.SaleId, v.LineNo,
  dbo.CleanText(v.SectionName) AS CategoryName,
  dbo.CleanText(v.ProductName) AS ProductName,
  TRY_CONVERT(int, v.Qty) AS Qty,
  TRY_CONVERT(decimal(12,2), v.Price) AS Price,
  CASE WHEN dbo.CleanText(v.Disc) = N'НЕТ' THEN 0
       ELSE TRY_CONVERT(int, NULLIF(
         REPLACE(REPLACE(v.Disc, N'%', N''), N' ', N''), N''))
  END AS Discount
INTO dbo.SrcItem
FROM dbo.CleanRows r
CROSS APPLY (VALUES
 (1,Раздел_А,Наименование_А,Количество_А,СкидкаПроц_А,ЦенаРуб_А),
 (2,Раздел_Б,Наименование_Б,Количество_Б,СкидкаПроц_Б,ЦенаРуб_Б),
 (3,Раздел_В,Наименование_В,Количество_В,СкидкаПроц_В,ЦенаРуб_В),
 (4,Раздел_Г,Наименование_Г,Количество_Г,СкидкаПроц_Г,ЦенаРуб_Г)
) v(LineNo, SectionName, ProductName, Qty, Disc, Price)
WHERE dbo.CleanText(v.ProductName) IS NOT NULL;
GO
SELECT COUNT(*) AS Positions,
       COUNT(DISTINCT SaleId) AS Sales
FROM dbo.SrcItem;`)}
 <p>В каждом кортеже порядок один и тот же. После номера идут раздел, название, количество, скидка, цена. Для «10 %» сначала убираем знак процента и пробел, затем получаем число 10. Значение «нет» превращается в 0.</p>
 ${tip('Ожидаемый результат','48 500 позиций относятся к 19 440 продажам. В одной продаже может быть несколько строк с одинаковым SaleId.')}
 <h3>Поймай ошибки до переноса</h3>
 ${sql(`SELECT * FROM dbo.SrcSale
WHERE SaleDate IS NULL OR SaleTime IS NULL
 OR CityName IS NULL OR CustomerName IS NULL
 OR StoreName IS NULL OR StoreAddress IS NULL
 OR CashierName IS NULL OR PaymentName IS NULL
 OR StatusName IS NULL;

SELECT * FROM dbo.SrcItem
WHERE CategoryName IS NULL
 OR Qty IS NULL OR Qty <= 0
 OR Price IS NULL OR Price <= 0
 OR Discount IS NULL OR Discount NOT BETWEEN 0 AND 100;`)}
 <p>Оба результата должны быть пустыми. Если есть строки, найди их в CleanRows по SaleId и сравни исходную запись с преобразованной. Не заменяй непонятную дату сегодняшней, а ошибочную цену нулём.</p>`],
 ['Проектирование и перенос','Как получить таблицы в 3НФ',()=>`
 <p>Посмотри, какие факты повторяются. Если магазин «Радуга» встречается тысячу раз, его адрес не нужно копировать в каждую продажу. Создадим для магазина одну строку с собственным номером.</p>
 <h3>Три шага нормализации</h3>
 <ol><li><b>1НФ.</b> В каждой ячейке одно значение. Вместо четырёх комплектов полей А–Г у нас строки позиций.</li><li><b>2НФ.</b> Для позиции нужен весь ключ из номера чека и номера строки. Дата определяется уже по одному чеку, поэтому хранится в Sale.</li><li><b>3НФ.</b> По товару узнаём его раздел, а по коду раздела — название. Чтобы название не повторялось, вынесем его в Category.</li></ol>
 <h3>Проверь, что можно связать</h3>
 <p>По условию в пределах каждой роли ФИО однозначно задаёт человека. Дополнительно проверим, что каждый покупатель связан с одним городом, кассир с одной точкой, точка с одним адресом, товар с одним разделом.</p>
 ${sql(`SELECT CustomerName FROM dbo.SrcSale
GROUP BY CustomerName HAVING COUNT(DISTINCT CityName) > 1;
SELECT CashierName FROM dbo.SrcSale
GROUP BY CashierName HAVING COUNT(DISTINCT StoreName) > 1;
SELECT StoreName FROM dbo.SrcSale
GROUP BY StoreName HAVING COUNT(DISTINCT StoreAddress) > 1;
SELECT ProductName FROM dbo.SrcItem
GROUP BY ProductName HAVING COUNT(DISTINCT CategoryName) > 1;`)}
 <p>Все четыре выборки пусты. На этих данных магазин можно узнавать по кассиру. Если в другом варианте кассир работает в разных точках, ссылку на магазин придётся хранить у продажи.</p>
 <h3>Как читать схему</h3>
 <p><b>PK</b> — уникальный номер строки в своей таблице. <b>FK</b> — поле со ссылкой на ключ другой таблицы. Например, у раздела «Конструкторы» условный Id равен 4. Тогда у каждого конструктора в Product хранится CategoryId = 4.</p>
 ${grid(['Таблица','На что ссылается'],[['Customer · покупатель','City · город'],['Cashier · кассир','Store · магазин'],['Product · товар','Category · раздел'],['Sale · продажа','Customer, Cashier, Payment, Statuses'],['SaleItem · позиция','Sale и Product']])}
 <h3>Создай справочники</h3>
 <p>Прочитай первый CREATE TABLE. <code>IDENTITY(1,1)</code> выдаёт номера с единицы. <code>NOT NULL</code> делает поле обязательным. <code>UNIQUE</code> не позволит дважды записать тот же город. После создания таблиц <code>INSERT … SELECT DISTINCT</code> переносит в них разные названия.</p>
 ${sql(lookupSQL())}
 <h3>Замени названия на номера</h3>
 <p>Разберём первый JOIN вслух. Берём покупателя из SrcSale, находим в City строку с точно таким же городом и забираем её Id. В Customer попадут ФИО и номер города. То же самое делаем для кассиров и товаров.</p>
 ${sql(`CREATE TABLE dbo.Customer (
 Id int IDENTITY PRIMARY KEY,
 Name nvarchar(150) NOT NULL UNIQUE,
 CityId int NOT NULL REFERENCES dbo.City(Id)
);
CREATE TABLE dbo.Cashier (
 Id int IDENTITY PRIMARY KEY,
 Name nvarchar(150) NOT NULL UNIQUE,
 StoreId int NOT NULL REFERENCES dbo.Store(Id)
);
CREATE TABLE dbo.Product (
 Id int IDENTITY PRIMARY KEY,
 Name nvarchar(150) NOT NULL UNIQUE,
 CategoryId int NOT NULL REFERENCES dbo.Category(Id)
);
GO
INSERT dbo.Customer(Name, CityId)
SELECT DISTINCT s.CustomerName, c.Id
FROM dbo.SrcSale s
JOIN dbo.City c ON c.Name = s.CityName;

INSERT dbo.Cashier(Name, StoreId)
SELECT DISTINCT s.CashierName, t.Id
FROM dbo.SrcSale s
JOIN dbo.Store t ON t.Name = s.StoreName;

INSERT dbo.Product(Name, CategoryId)
SELECT DISTINCT i.ProductName, c.Id
FROM dbo.SrcItem i
JOIN dbo.Category c ON c.Name = i.CategoryName;`)}
 ${tip('Что должно получиться','12 городов, 2 248 покупателей, 19 магазинов, 56 кассиров, 4 способа оплаты, 3 статуса, 4 раздела и 24 товара.')}
 <h3>Создай продажи и позиции</h3>
 <p>Цена относится к конкретной сделке. Если завтра цена товара изменится, вчерашний чек должен остаться прежним. Поэтому Price находится в SaleItem. Тип DECIMAL хранит сумму точно, а CHECK не пропустит отрицательную цену или скидку больше 100 %.</p>
 ${sql(`CREATE TABLE dbo.Sale (
 Id int IDENTITY PRIMARY KEY,
 SaleDate date NOT NULL,
 SaleTime time(0) NOT NULL,
 CustomerId int NOT NULL REFERENCES dbo.Customer(Id),
 CashierId int NOT NULL REFERENCES dbo.Cashier(Id),
 PaymentId int NOT NULL REFERENCES dbo.Payment(Id),
 StatusId int NOT NULL REFERENCES dbo.Statuses(Id)
);

CREATE TABLE dbo.SaleItem (
 SaleId int NOT NULL REFERENCES dbo.Sale(Id),
 LineNo tinyint NOT NULL CHECK (LineNo > 0),
 ProductId int NOT NULL REFERENCES dbo.Product(Id),
 Qty int NOT NULL CHECK (Qty > 0),
 Price decimal(12,2) NOT NULL CHECK (Price > 0),
 Discount tinyint NOT NULL CHECK (Discount BETWEEN 0 AND 100),
 PRIMARY KEY (SaleId, LineNo)
);`)}
 <p>Нам важно сохранить уже выданные в CleanRows номера чеков. Временно разрешаем вставить эти номера в Sale.Id через <code>IDENTITY_INSERT</code>. Сразу после вставки выключаем этот режим. У новых продаж номера снова будут формироваться автоматически.</p>
 ${sql(`SET XACT_ABORT ON;
BEGIN TRY
 BEGIN TRAN;
 SET IDENTITY_INSERT dbo.Sale ON;
 INSERT dbo.Sale(Id, SaleDate, SaleTime, CustomerId,
                 CashierId, PaymentId, StatusId)
 SELECT s.SaleId, s.SaleDate, s.SaleTime, c.Id,
        k.Id, p.Id, st.Id
 FROM dbo.SrcSale s
 JOIN dbo.Customer c ON c.Name = s.CustomerName
 JOIN dbo.Cashier k ON k.Name = s.CashierName
 JOIN dbo.Payment p ON p.Name = s.PaymentName
 JOIN dbo.Statuses st ON st.Name = s.StatusName;
 SET IDENTITY_INSERT dbo.Sale OFF;

 INSERT dbo.SaleItem(SaleId, LineNo, ProductId,
                     Qty, Price, Discount)
 SELECT i.SaleId, i.LineNo, p.Id, i.Qty, i.Price, i.Discount
 FROM dbo.SrcItem i
 JOIN dbo.Product p ON p.Name = i.ProductName;

 IF (SELECT COUNT(*) FROM dbo.Sale) <>
    (SELECT COUNT(*) FROM dbo.SrcSale)
 OR (SELECT COUNT(*) FROM dbo.SaleItem) <>
    (SELECT COUNT(*) FROM dbo.SrcItem)
   THROW 50001, N'Проверь совпадения в JOIN', 1;
 COMMIT;
END TRY
BEGIN CATCH
 IF XACT_STATE() <> 0 ROLLBACK;
 SET IDENTITY_INSERT dbo.Sale OFF;
 THROW;
END CATCH;`)}
 <p>Здесь транзакция объединяет загрузку двух таблиц. Если количество строк совпало, COMMIT сохраняет результат. При ошибке CATCH отменяет изменения и показывает причину. Если строк стало меньше, проверь совпадения названий в JOIN.</p>
 <p>Для схемы в SSMS открой в ToyExam папку <b>Диаграммы баз данных / Database Diagrams</b>. Если доступны права, создай новую диаграмму, добавь десять основных таблиц и сохрани. Stage, CleanRows, SrcSale и SrcItem служат для загрузки и сверки. В итоговую схему их не включай.</p>`],
 ['Проверка связей','Как собрать исходный чек обратно',()=>`
 <p>Теперь сделаем обратный путь. Сначала найдём одну продажу с четырьмя строками. Затем по её номеру покажем исходную широкую строку из CleanRows и рядом вернём понятные названия через JOIN.</p>
 ${sql(`DECLARE @id int;
SELECT TOP (1) @id = SaleId
FROM dbo.SrcItem
GROUP BY SaleId
HAVING COUNT(*) = 4
ORDER BY SaleId;

SELECT * FROM dbo.CleanRows WHERE SaleId = @id;

SELECT s.Id, s.SaleDate, s.SaleTime,
 c.Name AS Buyer, g.Name AS CityName,
 t.Name AS StoreName, t.StoreAddress,
 k.Name AS CashierName, pay.Name AS PaymentName,
 st.Name AS StatusName, i.LineNo, cat.Name AS SectionName,
 p.Name AS ProductName, i.Qty, i.Price, i.Discount
FROM dbo.Sale s
JOIN dbo.SaleItem i ON s.Id = i.SaleId
JOIN dbo.Product p ON p.Id = i.ProductId
JOIN dbo.Category cat ON cat.Id = p.CategoryId
JOIN dbo.Customer c ON c.Id = s.CustomerId
JOIN dbo.City g ON g.Id = c.CityId
JOIN dbo.Cashier k ON k.Id = s.CashierId
JOIN dbo.Store t ON t.Id = k.StoreId
JOIN dbo.Payment pay ON pay.Id = s.PaymentId
JOIN dbo.Statuses st ON st.Id = s.StatusId
WHERE s.Id = @id
ORDER BY i.LineNo;`)}
 <p>Запусти блок целиком, иначе переменная @id не будет объявлена. Сравни каждую букву А–Г с соответствующим номером 1–4. В четырёх строках должны повторяться дата и номер чека. Меняются данные позиций.</p>
 <h3>Проверь всю базу</h3>
 <p>Одинаковые итоги по количеству ещё не гарантируют, что перенесены те же позиции. <code>EXCEPT</code> показывает строки из верхней выборки, которых нет в нижней. Сверим оба направления.</p>
 ${sql(`SELECT COUNT(*) AS Sales FROM dbo.Sale;
SELECT COUNT(*) AS Positions FROM dbo.SaleItem;

SELECT SaleId, LineNo, ProductName, Qty, Price, Discount
FROM dbo.SrcItem
EXCEPT
SELECT i.SaleId, i.LineNo, p.Name, i.Qty, i.Price, i.Discount
FROM dbo.SaleItem i JOIN dbo.Product p ON p.Id=i.ProductId;

SELECT i.SaleId, i.LineNo, p.Name, i.Qty, i.Price, i.Discount
FROM dbo.SaleItem i JOIN dbo.Product p ON p.Id=i.ProductId
EXCEPT
SELECT SaleId, LineNo, ProductName, Qty, Price, Discount
FROM dbo.SrcItem;

SELECT i.* FROM dbo.SaleItem i
LEFT JOIN dbo.Sale s ON s.Id=i.SaleId
LEFT JOIN dbo.Product p ON p.Id=i.ProductId
WHERE s.Id IS NULL OR p.Id IS NULL;`)}
 ${tip('Результат проверки','Сначала 19 440 и 48 500. Затем три пустые выборки. Первые две показывали бы расхождения, третья — позиции без продажи или товара. Повтор пары SaleId и LineNo запрещает составной ключ.')}
 <p>Почему здесь LEFT JOIN? Если у позиции нет соответствующего товара, обычный INNER JOIN скроет её. LEFT JOIN оставит позицию, а в поле p.Id мы увидим NULL.</p>`],
 ['Сводный отчёт','Как посчитать деньги по разделам',()=>`
 <p>В этом отчёте одна строка результата соответствует разделу игрушек. До группировки одна строка — одна позиция завершённой продажи.</p>
 <h3>Рассчитай сумму одной позиции</h3>
 <p>В нашем первом чеке две машинки по 1 777 ₽. До скидки это 3 554 ₽. Скидка 10 % равна 355,40 ₽. К оплате остаётся 3 198,60 ₽.</p>
 ${sql(`SELECT 1777 * 2 AS Gross,
  1777 * 2 * 10 / 100.0 AS DiscountSum,
  1777 * 2 * (100 - 10) / 100.0 AS Net;`)}
 <p>Вместо конкретных чисел подставь поля Price, Qty, Discount. Деление на 100.0 помогает избежать целочисленного деления. В итоговом запросе SUM сложит суммы всех подходящих позиций.</p>
 <h3>Собери запрос по частям</h3>
 <ol><li><b>FROM и JOIN.</b> Из SaleItem идём через Sale к статусу, а через Product к названию раздела.</li><li><b>WHERE.</b> Оставляем только «Завершено». Остальные продажи остаются в базе.</li><li><b>GROUP BY.</b> Складываем позиции каждого раздела вместе. ROLLUP добавляет общий итог.</li><li><b>SELECT.</b> COUNT(*) считает позиции, SUM вычисляет деньги. COALESCE даёт итоговой строке название «Итого».</li></ol>
 ${sql(P[4].sql)}
 ${tip('Сверь пять строк','Четыре раздела и общий итог. Всего 41 040 позиций. До скидок 125 571 686,00 ₽, скидки 8 182 865,64 ₽, после скидок 117 388 820,36 ₽.')}
 ${report()}
 <p>Если сумма завышена, временно убери группировку и посмотри на пары SaleId и LineNo. Каждая должна встретиться ровно один раз. Частая причина дублей — соединение таблиц по неуникальному полю.</p>`],
 ['Индивидуальный запрос','Как отобрать магазины и вывести тройку',()=>`
 <p>Нужны завершённые продажи за 2025 год с 13:00 включительно. Из них нужны только позиции со скидкой от 5 %. Магазин проходит, если осталось хотя бы 183 разных чека.</p>
 <h3>Почему нужны два счётчика</h3>
 ${grid(['Чек','Скидка','Берём'],[['21','5 %','Да'],['21','10 %','Да'],['22','0 %','Нет'],['23','7 %','Да']])}
 <p>После фильтра видны три позиции, но чека всего два — 21 и 23. Поэтому <code>COUNT(*)</code> вернёт 3, а <code>COUNT(DISTINCT s.Id)</code> вернёт 2. Суммируем все три подходящие позиции.</p>
 <h3>Переведи условия в SQL</h3>
 <ol><li>В WHERE задай начало 2025 года включительно и начало 2026 года исключительно. Добавь время, статус и скидку.</li><li>Через кассира найди магазин и сгруппируй по названию.</li><li>В HAVING проверь число разных чеков после отбора.</li><li>COUNT(*) OVER() посчитает прошедшие группы ещё до TOP (3).</li><li>Сортируй по убыванию суммы, затем числа чеков. При равенстве обоих — по названию от А до Я.</li></ol>
 ${sql(P[5].sql)}
 ${tip('Как читать ответ','В GroupsTotal будет 12 в каждой строке. Это число прошедших магазинов. На экране три строки, потому что TOP (3) оставил только лидеров.')}
 ${grid(['Магазин','Чеки','Поз.','Сумма, ₽'],[['Север','195','330','951 875,92'],['Вега','199','333','931 505,97'],['Ритм','207','335','926 431,19']])}
 <p>Время и скидку проверяем в WHERE, потому что они известны у конкретной продажи и позиции. Для порога 183 сначала нужно собрать группу, поэтому его проверяем в HAVING.</p>`],
 ['Пробная продажа и откат','Как изменить ровно одну строку',()=>`
 <p>Представь черновик. <code>BEGIN TRAN</code> начинает транзакцию. Внутри видны новые данные. <code>ROLLBACK</code> отменяет все изменения с момента начала транзакции. Именно это требуется в последнем задании.</p>
 <ol><li>В новом окне ToyExam без открытых транзакций выполни сводный отчёт и запиши общий итог.</li><li>В блоке ниже возьмём существующие коды клиента, кассира, оплаты и двух товаров. Так не нужно угадывать номера.</li><li>Создадим чек и сразу получим его номер через SCOPE_IDENTITY(). Добавим две позиции с нулевой скидкой.</li><li>В UPDATE укажем и номер чека, и номер строки. Условие только по чеку изменило бы обе позиции. Сразу читаем @@ROWCOUNT.</li><li>Сравним суммы, откатим транзакцию и проверим отсутствие чека.</li></ol>
 ${tip('Выполни блок целиком','Не оставляй открытую транзакцию. В примере обе ветки, успешная и с ошибкой, завершаются откатом.')}
 ${sql(`SET XACT_ABORT ON;
BEGIN TRY
 BEGIN TRAN;
 DECLARE @a int = (SELECT MIN(Id) FROM dbo.Product);
 DECLARE @b int = (SELECT MAX(Id) FROM dbo.Product);

 INSERT dbo.Sale(CustomerId,CashierId,PaymentId,
                 StatusId,SaleDate,SaleTime)
 SELECT TOP (1) s.CustomerId, s.CashierId, s.PaymentId,
        s.StatusId, '20250610', '14:00'
 FROM dbo.Sale s
 JOIN dbo.Statuses st ON st.Id=s.StatusId
 WHERE st.Name=N'ЗАВЕРШЕНО'
 ORDER BY s.Id;

 DECLARE @id int = SCOPE_IDENTITY();
 INSERT dbo.SaleItem(SaleId,LineNo,ProductId,Qty,Price,Discount)
 VALUES (@id,1,@a,2,990,0), (@id,2,@b,1,500,0);

 SELECT SUM(Price*Qty*(100-Discount)/100.0) AS BeforeSum
 FROM dbo.SaleItem WHERE SaleId=@id;

 UPDATE dbo.SaleItem SET Discount=5
 WHERE SaleId=@id AND LineNo=1;
 SELECT @@ROWCOUNT AS Changed;

 SELECT SUM(Price*Qty*(100-Discount)/100.0) AS AfterSum
 FROM dbo.SaleItem WHERE SaleId=@id;
 ROLLBACK;

 SELECT COUNT(*) AS Remaining
 FROM dbo.Sale WHERE Id=@id;
END TRY
BEGIN CATCH
 IF XACT_STATE() <> 0 ROLLBACK;
 THROW;
END CATCH;

SELECT SUM(i.Qty*i.Price*(100-i.Discount)/100.0) AS Net
FROM dbo.SaleItem i
JOIN dbo.Sale s ON s.Id=i.SaleId
JOIN dbo.Statuses st ON st.Id=s.StatusId
WHERE st.Name=N'ЗАВЕРШЕНО';`)}
 ${grid(['Результат','Ожидаем'],[['До изменения','2 480,00 ₽'],['Изменено строк','1'],['После изменения','2 381,00 ₽'],['Чеков с новым ID после отката','0'],['Итог после отката','117 388 820,36 ₽']])}
 <p>Скидка составила 2 × 990 × 5 / 100 = 99 ₽. Вторая позиция осталась без скидки. Следующий номер IDENTITY после отката может пропустить значение. Для проверки важны отсутствие пробной продажи и восстановленная сумма.</p>`],
 ['Что показать на защите','Краткий план объяснения',()=>`
 <p>Сохрани запросы по этапам через Ctrl+S. Перед защитой открой схему связей и результаты проверок. Для демонстрации используй запросы на чтение, повторно загружать данные не нужно.</p>
 <h3>Пример ответа для файла с игрушками</h3><p>На экзамене расскажи про свою предметную область и подставь результаты собственных проверок.</p>
 <p><b>Импорт.</b> «Сначала я сохранил 20 000 строк без изменений. После сравнения всех исходных полей исключил 560 лишних копий. Осталось 19 440 продаж».</p>
 <p><b>Схема.</b> «Одна продажа содержит несколько позиций. Я вынес их в SaleItem. Номер продажи и номер позиции вместе уникальны. Цена хранится в позиции, поэтому изменение цены товара не меняет старые чеки».</p>
 <p><b>Связи.</b> «Справочники заполнил разными очищенными значениями. Через JOIN получил их ID. Я сверил позиции в обе стороны через EXCEPT и восстановил чек с четырьмя товарами».</p>
 <p><b>Отчёты.</b> «Все статусы сохранены, в выручку вошли только завершённые продажи. У одного чека бывает несколько подходящих строк. Поэтому для порога я считал разные чеки, а для суммы взял каждую подходящую строку».</p>
 <p><b>Изменения.</b> «Я создал пробный чек и изменил скидку у одной позиции. Сумма снизилась на 99 рублей. После отката проверил, что чек исчез и выручка восстановилась».</p>
 <h3>Если что-то пошло не так</h3>
 <p><b>Invalid object name.</b> Проверь текущую базу через SELECT DB_NAME(), название таблицы, схему dbo и выполнение предыдущего этапа.</p>
 <p><b>Cannot insert NULL.</b> Найди столбец в сообщении. Проверь исходный текст, результат TRY_CONVERT и заполнение обязательных полей.</p>
 <p><b>Нарушение FOREIGN KEY.</b> Проверь, что родительский справочник заполнен и нужный код есть. Не отключай проверку ключа ради импорта.</p>
 <p><b>Ошибка UNIQUE или PRIMARY KEY.</b> Проверь повторную загрузку и дубли. Проверь, не связан ли один ключ с двумя разными значениями.</p>
 <p><b>Другая предметная область.</b> Сначала определи, что означает одна строка и какие поля повторяются блоками. Затем выпиши сущности, свойства и связи. Числа этого примера относятся только к файлу с игрушками.</p>
 <h3>Справка Microsoft</h3>
 <div class="refs">${[['integration-services/import-export-data/start-the-sql-server-import-and-export-wizard','Запуск мастера импорта'],['integration-services/import-export-data/connect-to-a-flat-file-data-source-sql-server-import-and-export-wizard','Параметры CSV'],['t-sql/queries/from-transact-sql','JOIN и APPLY'],['t-sql/queries/select-group-by-transact-sql','GROUP BY и ROLLUP']].map(([path,label])=>'<a target="_blank" rel="noopener noreferrer" href="https://learn.microsoft.com/ru-ru/sql/'+path+'">'+label+'</a>').join('')}</div>`]
];
function lookupSQL(){
 const pairs=[['City','CityName'],['Payment','PaymentName'],['Statuses','StatusName'],['Category','CategoryName'],['Store','StoreName']];
 const create=pairs.map(([table])=>`CREATE TABLE dbo.${table} (
 Id int IDENTITY(1,1) PRIMARY KEY,
 Name nvarchar(150) NOT NULL UNIQUE${table==='Store'?',\n StoreAddress nvarchar(150) NOT NULL':''}
);`).join('\n');
 const insert=pairs.map(([table,col])=>`INSERT dbo.${table}(Name${table==='Store'?', StoreAddress':''})
SELECT DISTINCT ${col}${table==='Store'?', StoreAddress':''}
FROM dbo.${table==='Category'?'SrcItem':'SrcSale'};`).join('\n\n');
 return create+'\nGO\n'+insert
}
const tip=(title,t)=>'<div class="example"><strong>'+title+'</strong>'+t+'</div>';
const grid=(cols,rows)=>'<table><thead><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
const sql=code=>'<div class="snippet"><div class="cardhead"><b>T-SQL</b>'+btn('copySQL','Копировать','link')+'</div><pre>'+esc(code)+'</pre></div>';
async function copySQL(b){
 const pre=b.parentNode.nextElementSibling;
 try{await navigator.clipboard.writeText(pre.textContent);toast('SQL скопирован')}
 catch{const selection=window.getSelection();selection.removeAllRanges();const r=document.createRange();r.selectNodeContents(pre);selection.addRange(r);toast('Код выделен. Выбери «Копировать»')}
}
function guide(){
 const i=s.lesson||0,c=chapters[i];
 return '<section class="panel reader"><div class="cardhead">'+btn('toc',I('list')+'Содержание','link')+'<span class="muted">Пример · '+(i+1)+' из '+chapters.length+'</span></div>'+bar(i+1,chapters.length)+'<article class="flow"><h2>'+c[0]+'</h2><p class="lead">'+c[1]+'</p>'+c[2]()+'</article><div class="lessonfoot">'+(i<chapters.length-1?btn('lesson:'+(i+1),'Далее · '+chapters[i+1][0],'primary'):btn('lesson:0','Вернуться к началу','primary'))+'<div class="cardhead">'+(i?btn('lesson:'+(i-1),'Назад','link'):'')+btn('toc','Содержание','link')+'</div></div></section>'
}
function contents(){
 modal('Содержание','<div class="toc">'+chapters.map(([name],i)=>btn('lesson:'+i,'<span class="num">'+(i+1)+'</span>'+name,'option '+(i===(s.lesson||0)?'selected':''))).join('')+'</div>')
}
function guideHash(){
 const m=location.hash.match(/^#guide(?:-([1-9]))?$/);
 if(!m)return;
 s.page='lab';s.labMode='guide';s.lesson=m[1]?Number(m[1])-1:0;
}
function setGuideLink(){
 const hash=s.page==='lab'&&s.labMode==='guide'?'#guide-'+((s.lesson||0)+1):'';
 if(location.hash!==hash&&(hash||location.hash.startsWith('#guide'))){
  try{history.replaceState(null,'',location.pathname+location.search+hash)}catch{}
 }
}
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#guide')){guideHash();render()}});
