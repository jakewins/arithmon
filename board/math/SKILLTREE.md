# Skill tree: Kindergarten to grade 2

What the standards ask for, what the game has, and what is planned. The order of work is in [SEQUENCE.md](SEQUENCE.md).

## Sources

- **Statements and prerequisites:** [Learning Commons Knowledge Graph](https://github.com/learning-commons-org/knowledge-graph) v1.18.0, files `nodes.jsonl` and `relationships.jsonl`, read on 2026-12-30. Knowledge Graph is provided by Learning Commons under the CC BY 4.0 license. The prerequisites are its `buildsTowards` links, from the Student Achievement Partners Coherence Map.
- **Check on the wording:** the [Common Core standards PDF](https://corestandards.org/wp-content/uploads/2023/09/Math_Standards1.pdf). The statements of every K-2 standard outside Geometry match it, apart from punctuation, spacing and footnote marks. The graph leaves out footnotes and the examples for 1.OA.B.3 and 2.MD.C.8; the stories quote those from the PDF. Geometry wording was not compared.
- **Changes made here:** `□` replaces a LaTeX box in 1.OA.D.8, "1–20" and "100–900" use the PDF's dash, and formatting marks are gone. Parts a-c of 1.NBT.B.2 and 2.NBT.A.1 are listed with their parent.

The source describes `buildsTowards` as "proficiency in one entity supports the likelihood of success in another ... without requiring strict prerequisite order". It is guidance, so the game's links differ in places. The reasons are below the tables.

## Skills and standards

The game will have 37 skills when all planned stories are done: one for each of the 35 standards that it covers, and two that are a part of a standard.

- "Stories with two steps" is a part of 2.OA.A.1. It is a skill of its own since STORY-0536, because it is too steep for a first grader if the very first story within 100 can have two steps.

- "New tens and hundreds" is the harder part of 2.NBT.B.7 (STORY-0538). In one skill, the first problem could be 403 - 126, and two right answers with whole hundreds would pass it.

A skill in the save has the name of its standard. A skill that is only a part of a standard adds a hyphen and words in small letters: `2.OA.A.1-two-steps`, `2.NBT.B.7-new-tens`. No standard has a hyphen, so the two never clash. The grade still comes first.

## Standards

"Done" means that the generator covers the standard's number range and problem types. Common Core also asks children to use objects, explain and draw. The game cannot grade that, and the table does not count it against a skill.

### Kindergarten

| Standard | Statement | Status | Prerequisites (source) | Prerequisites (game, planned) | Widget | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| K.CC.A.1 | Count to 100 by ones and by tens. | missing | none | none | numeric input, radio | not planned |
| K.CC.A.2 | Count forward beginning from a given number within the known sequence (instead of having to begin at 1). | missing | none | K.CC.A.1 | numeric input, radio | not planned |
| K.CC.A.3 | Write numbers from 0 to 20. Represent a number of objects with a written numeral 0-20 (with 0 representing a count of no objects). | covered by K.CC.B.5. Typing the numeral stands in for writing it | none | - | - | - |
| K.CC.B.4 | Understand the relationship between numbers and quantities; connect counting to cardinality. | covered by its parts | none | - | - | - |
| K.CC.B.4.a | When counting objects, say the number names in the standard order, pairing each object with one and only one number name and each number name with one and only one object. | covered by K.CC.B.5. Counting aloud cannot be graded | none | - | - | - |
| K.CC.B.4.b | Understand that the last number name said tells the number of objects counted. The number of objects is the same regardless of their arrangement or the order in which they were counted. | covered by K.CC.B.5 | K.CC.B.4.a | - | - | - |
| K.CC.B.4.c | Understand that each successive number name refers to a quantity that is one larger. | missing | none | K.CC.A.1 | numeric input, radio, `objects` figure in one variant | not planned |
| K.CC.B.5 | Count to answer "how many?" questions about as many as 20 things arranged in a line, a rectangular array, or a circle, or as many as 10 things in a scattered configuration; given a number from 1–20, count out that many objects. | missing | K.CC.B.4.b | none | numeric input, radio, with `objects` figure | not planned |
| K.CC.C.6 | Identify whether the number of objects in one group is greater than, less than, or equal to the number of objects in another group, e.g., by using matching and counting strategies. | missing | none | K.CC.B.5 | radio with `objects` figure | not planned |
| K.CC.C.7 | Compare two numbers between 1 and 10 presented as written numerals. | missing | K.CC.C.6 | K.CC.C.6 | radio | not planned |
| K.OA.A.1 | Represent addition and subtraction with objects, fingers, mental images, drawings, sounds (e.g., claps), acting out situations, verbal explanations, expressions, or equations. | missing | none | K.CC.B.5 | radio with `objects` figure | not planned |
| K.OA.A.2 | Solve addition and subtraction word problems, and add and subtract within 10, e.g., by using objects or drawings to represent the problem. | partial. No word problems. | K.OA.A.1 | K.OA.A.5, K.OA.A.1 | numeric input, radio | 0508, 0512 |
| K.OA.A.3 | Decompose numbers less than or equal to 10 into pairs in more than one way, e.g., by using objects or drawings, and record each decomposition by a drawing or equation (e.g., 5 = 2 + 3 and 5 = 4 + 1). | done | K.OA.A.2 | K.OA.A.2 | radio | - |
| K.OA.A.4 | For any number from 1 to 9, find the number that makes 10 when added to the given number, e.g., by using objects or drawings, and record the answer with a drawing or equation. | done | K.OA.A.3 | K.OA.A.3 | numeric input, radio | 0508 |
| K.OA.A.5 | Fluently add and subtract within 5. | done | K.OA.A.3 | none | numeric input, radio | 0508 |
| K.NBT.A.1 | Compose and decompose numbers from 11 to 19 into ten ones and some further ones, e.g., by using objects or drawings, and record each composition or decomposition by a drawing or equation (e.g., 18 = 10 + 8); understand that these numbers are composed of ten ones and one, two, three, four, five, six, seven, eight, or nine ones. | done | K.OA.A.3 | K.OA.A.3 | numeric input, two boxes, radio | 0502, 0503 |
| K.MD.A.1 | Describe measurable attributes of objects, such as length or weight. Describe several measurable attributes of a single object. | out of scope. Describing objects, not arithmetic | none | - | - | - |
| K.MD.A.2 | Directly compare two objects with a measurable attribute in common, to see which object has "more of"/"less of" the attribute, and describe the difference. For example, directly compare the heights of two children and describe one child as taller/shorter. | out of scope. Comparing real objects | K.MD.A.1 | - | - | - |
| K.MD.B.3 | Classify objects into given categories; count the numbers of objects in each category and sort the categories by count. | out of scope. Sorting; needs a new sorting screen | K.CC.C.6, K.MD.A.2 | - | - | - |
| K.G.A.1 | Describe objects in the environment using names of shapes, and describe the relative positions of these objects using terms such as above, below, beside, in front of, behind, and next to. | out of scope. Shapes, not arithmetic | none | - | - | - |
| K.G.A.2 | Correctly name shapes regardless of their orientations or overall size. | out of scope. Shapes, not arithmetic | none | - | - | - |
| K.G.A.3 | Identify shapes as two-dimensional (lying in a plane, "flat") or three-dimensional ("solid"). | out of scope. Shapes, not arithmetic | none | - | - | - |
| K.G.B.4 | Analyze and compare two- and three-dimensional shapes, in different sizes and orientations, using informal language to describe their similarities, differences, parts (e.g., number of sides and vertices/"corners") and other attributes (e.g., having sides of equal length). | out of scope. Shapes, not arithmetic | K.G.A.1, K.G.A.2, K.G.A.3 | - | - | - |
| K.G.B.5 | Model shapes in the world by building shapes from components (e.g., sticks and clay balls) and drawing shapes. | out of scope. Shapes, not arithmetic | K.G.A.1, K.G.A.2, K.G.A.3 | - | - | - |
| K.G.B.6 | Compose simple shapes to form larger shapes. For example, "Can you join these two triangles with full sides touching to make a rectangle?" | out of scope. Shapes, not arithmetic | K.G.A.1, K.G.A.2, K.G.A.3 | - | - | - |

### Grade 1

| Standard | Statement | Status | Prerequisites (source) | Prerequisites (game, planned) | Widget | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 1.OA.A.1 | Use addition and subtraction within 20 to solve word problems involving situations of adding to, taking from, putting together, taking apart, and comparing, with unknowns in all positions, e.g., by using objects, drawings, and equations with a symbol for the unknown number to represent the problem. | done. The harder compare wording, which turns the sign around, is in 0535 | K.OA.A.2 | 1.OA.C.6, 1.OA.D.8 | numeric input, radio | 0511, 0535 |
| 1.OA.A.2 | Solve word problems that call for addition of three whole numbers whose sum is less than or equal to 20, e.g., by using objects, drawings, and equations with a symbol for the unknown number to represent the problem. | done | 1.OA.A.1 | 1.OA.A.1 | numeric input, radio | 0522 |
| 1.OA.B.3 | Apply properties of operations as strategies to add and subtract. | done | K.OA.A.2 | K.OA.A.2 | numeric input, radio | 0521 |
| 1.OA.B.4 | Understand subtraction as an unknown-addend problem. For example, subtract 10 - 8 by finding the number that makes 10 when added to 8. | done | K.OA.A.2 | K.OA.A.2 | numeric input, radio, dropdown | 0502, 0503 |
| 1.OA.C.5 | Relate counting to addition and subtraction (e.g., by counting on 2 to add 2). | done | K.CC.B.4.c | K.CC.B.4.c, K.OA.A.2 | numeric input, radio, number line 0-20 | 0520 |
| 1.OA.C.6 | Add and subtract within 20, demonstrating fluency for addition and subtraction within 10. Use strategies such as counting on; making ten (e.g., 8 + 6 = 8 + 2 + 4 = 10 + 4 = 14); decomposing a number leading to a ten (e.g., 13 - 4 = 13 - 3 - 1 = 10 - 1 = 9); using the relationship between addition and subtraction (e.g., knowing that 8 + 4 = 12, one knows 12 - 8 = 4); and creating equivalent but easier or known sums (e.g., adding 6 + 7 by creating the known equivalent 6 + 6 + 1 = 12 + 1 = 13). | done | 1.OA.B.3, 1.OA.B.4, 1.OA.C.5, K.OA.A.2, K.OA.A.3, K.OA.A.4, K.OA.A.5 | 1.OA.B.3, 1.OA.B.4, 1.OA.C.5, K.OA.A.4 | numeric input, radio, number line | 0509 |
| 1.OA.D.7 | Understand the meaning of the equal sign, and determine if equations involving addition and subtraction are true or false. For example, which of the following equations are true and which are false? 6 = 6, 7 = 8 - 1, 5 + 2 = 2 + 5, 4 + 1 = 5 + 2. | done | none | 1.OA.C.6 | radio, dropdown, numeric input | 0510 |
| 1.OA.D.8 | Determine the unknown whole number in an addition or subtraction equation relating three whole numbers. For example, determine the unknown number that makes the equation true in each of the equations 8 + ? = 11, 5 = □ - 3, 6 + 6 = □. | done | 1.OA.D.7 | 1.OA.D.7 | radio, dropdown, numeric input | 0510 |
| 1.NBT.A.1 | Count to 120, starting at any number less than 120. In this range, read and write numerals and represent a number of objects with a written numeral. | done. Numerals for drawn objects are left out: 120 objects do not fit on the screen | K.CC.A.1 | K.NBT.A.1 | numeric input, radio | 0523 |
| 1.NBT.B.2 | Understand that the two digits of a two-digit number represent amounts of tens and ones. Understand the following as special cases: (a) 10 can be thought of as a bundle of ten ones — called a "ten." (b) the numbers from 11 to 19 are composed of a ten and one, two, three, four, five, six, seven, eight, or nine ones. (c) the numbers 10, 20, 30, 40, 50, 60, 70, 80, 90 refer to one, two, three, four, five, six, seven, eight, or nine tens (and 0 ones). | done | 1.NBT.A.1, K.NBT.A.1 | 1.NBT.A.1, K.NBT.A.1 | numeric input, two boxes, radio | 0509 |
| 1.NBT.B.3 | Compare two two-digit numbers based on meanings of the tens and ones digits, recording the results of comparisons with the symbols >, =, and <. | done | 1.NBT.B.2, K.CC.C.7 | 1.NBT.B.2, K.CC.C.7 | comparison, dropdown, number line | 0507 |
| 1.NBT.C.4 | Add within 100, including adding a two-digit number and a one-digit number, and adding a two-digit number and a multiple of 10, using concrete models or drawings and strategies based on place value, properties of operations, and/or the relationship between addition and subtraction; relate the strategy to a written method and explain the reasoning used. Understand that in adding two-digit numbers, one adds tens and tens, ones and ones; and sometimes it is necessary to compose a ten. | done | 1.NBT.B.2, 1.OA.C.6 | 1.NBT.B.2, 1.OA.C.6 | numeric input, radio, number line | 0507, 0509 |
| 1.NBT.C.5 | Given a two-digit number, mentally find 10 more or 10 less than the number, without having to count; explain the reasoning used. | done | 1.NBT.B.2 | 1.NBT.B.2 | numeric input, radio, number line | 0507 |
| 1.NBT.C.6 | Subtract multiples of 10 in the range 10-90 from multiples of 10 in the range 10-90 (positive or zero differences), using concrete models or drawings and strategies based on place value, properties of operations, and/or the relationship between addition and subtraction; relate the strategy to a written method and explain the reasoning used. | done | 1.NBT.B.2 | 1.NBT.B.2 | numeric input, radio | 0524 |
| 1.MD.A.1 | Order three objects by length; compare the lengths of two objects indirectly by using a third object. | out of scope. Ordering by length; needs new pictures | K.MD.A.2 | - | - | - |
| 1.MD.A.2 | Express the length of an object as a whole number of length units, by laying multiple copies of a shorter object (the length unit) end to end; understand that the length measurement of an object is the number of same-size length units that span it with no gaps or overlaps. | out of scope. Measuring; needs a new widget | 1.MD.A.1 | - | - | - |
| 1.MD.B.3 | Tell and write time in hours and half-hours using analog and digital clocks. | out of scope. Clocks; not arithmetic, needs a new widget | none | - | - | - |
| 1.MD.C.4 | Organize, represent, and interpret data with up to three categories; ask and answer questions about the total number of data points, how many in each category, and how many more or less are in one category than in another. | out of scope. Needs charts | 1.OA.A.1, 1.OA.A.2, K.MD.B.3 | - | - | - |
| 1.G.A.1 | Distinguish between defining attributes (e.g., triangles are closed and three-sided) versus non-defining attributes (e.g., color, orientation, overall size); build and draw shapes to possess defining attributes. | out of scope. Shapes, not arithmetic | K.G.B.4, K.G.B.5 | - | - | - |
| 1.G.A.2 | Compose two-dimensional shapes (rectangles, squares, trapezoids, triangles, half-circles, and quarter-circles) or three-dimensional shapes (cubes, right rectangular prisms, right circular cones, and right circular cylinders) to create a composite shape, and compose new shapes from the composite shape. | out of scope. Shapes, not arithmetic | K.G.B.6 | - | - | - |
| 1.G.A.3 | Partition circles and rectangles into two and four equal shares, describe the shares using the words halves, fourths, and quarters, and use the phrases half of, fourth of, and quarter of. Describe the whole as two of, or four of the shares. Understand for these examples that decomposing into more equal shares creates smaller shares. | out of scope. Shapes, not arithmetic | 1.G.A.2 | - | - | - |

### Grade 2

| Standard | Statement | Status | Prerequisites (source) | Prerequisites (game, planned) | Widget | Stories |
| --- | --- | --- | --- | --- | --- | --- |
| 2.OA.A.1 | Use addition and subtraction within 100 to solve one- and two-step word problems involving situations of adding to, taking from, putting together, taking apart, and comparing, with unknowns in all positions, e.g., by using drawings and equations with a symbol for the unknown number to represent the problem. | done, as two skills | 1.NBT.C.4, 1.NBT.C.5, 1.NBT.C.6, 1.OA.A.1 | 1.NBT.C.4, 1.NBT.C.5, 1.NBT.C.6, 1.OA.A.1 | numeric input, radio | 0535 |
| 2.OA.A.1-two-steps | Our own part of 2.OA.A.1: its stories with two steps. | done | none | 1.OA.A.2, 2.OA.A.1, 2.NBT.B.5 | numeric input, radio | 0536 |
| 2.OA.B.2 | Fluently add and subtract within 20 using mental strategies. By end of Grade 2, know from memory all sums of two one-digit numbers. | done | 1.OA.C.6 | 1.OA.C.6 | numeric input, radio | 0526 |
| 2.OA.C.3 | Determine whether a group of objects (up to 20) has an odd or even number of members, e.g., by pairing objects or counting them by 2s; write an equation to express an even number as a sum of two equal addends. | done | 1.OA.D.7 | 1.OA.D.7 | radio, numeric input, `objects` figure | 0527 |
| 2.OA.C.4 | Use addition to find the total number of objects arranged in rectangular arrays with up to 5 rows and up to 5 columns; write an equation to express the total as a sum of equal addends. | done | 1.OA.D.7 | 1.OA.D.7 | numeric input, radio, `array` figure | 0528 |
| 2.NBT.A.1 | Understand that the three digits of a three-digit number represent amounts of hundreds, tens, and ones; e.g., 706 equals 7 hundreds, 0 tens, and 6 ones. Understand the following as special cases: (a) 100 can be thought of as a bundle of ten tens — called a "hundred." (b) the numbers 100, 200, 300, 400, 500, 600, 700, 800, 900 refer to one, two, three, four, five, six, seven, eight, or nine hundreds (and 0 tens and 0 ones). | done | 1.NBT.B.2, 2.NBT.A.2 | 1.NBT.B.2, 2.NBT.A.2 | three boxes, numeric input, radio | 0530 |
| 2.NBT.A.2 | Count within 1000; skip-count by 5s, 10s, and 100s. | done | none | 1.NBT.B.2 | numeric input, radio | 0529 |
| 2.NBT.A.3 | Read and write numbers to 1000 using base-ten numerals, number names, and expanded form. | done | 2.NBT.A.1 | 2.NBT.A.1 | numeric input, radio | 0531 |
| 2.NBT.A.4 | Compare two three-digit numbers based on meanings of the hundreds, tens, and ones digits, using >, =, and < symbols to record the results of comparisons. | done | 2.NBT.A.1 | 2.NBT.A.1 | comparison, radio | 0532 |
| 2.NBT.B.5 | Fluently add and subtract within 100 using strategies based on place value, properties of operations, and/or the relationship between addition and subtraction. | done | 1.NBT.C.4, 1.NBT.C.5, 1.NBT.C.6, 2.OA.B.2 | 1.NBT.C.4, 1.NBT.C.5, 1.NBT.C.6, 2.OA.B.2 | numeric input, radio | 0534 |
| 2.NBT.B.6 | Add up to four two-digit numbers using strategies based on place value and properties of operations. | missing | 2.NBT.A.1, 2.NBT.B.7 | 2.NBT.A.1, 2.NBT.B.7 | numeric input, radio | 0539 |
| 2.NBT.B.7 | Add and subtract within 1000, using concrete models or drawings and strategies based on place value, properties of operations, and/or the relationship between addition and subtraction; relate the strategy to a written method. Understand that in adding or subtracting three-digit numbers, one adds or subtracts hundreds and hundreds, tens and tens, ones and ones; and sometimes it is necessary to compose or decompose tens or hundreds. | the easier part done, the harder one missing | 2.NBT.A.1 | 2.NBT.A.1, 2.NBT.B.5 | numeric input, radio | 0537 |
| 2.NBT.B.7-new-tens | Our own part of 2.NBT.B.7: the problems with a new ten or hundred, or one to take apart. | missing | none | 2.NBT.B.7 | numeric input, radio | 0538 |
| 2.NBT.B.8 | Mentally add 10 or 100 to a given number 100–900, and mentally subtract 10 or 100 from a given number 100–900. | done | 2.NBT.A.1 | 2.NBT.A.1 | numeric input, radio | 0533 |
| 2.NBT.B.9 | Explain why addition and subtraction strategies work, using place value and the properties of operations. | missing. Will be partial: the game cannot grade an explanation | 1.OA.B.3, 1.OA.B.4 | 1.OA.B.3, 1.OA.B.4, 2.NBT.B.5 | radio, numeric input | 0543 |
| 2.MD.A.1 | Measure the length of an object by selecting and using appropriate tools such as rulers, yardsticks, meter sticks, and measuring tapes. | out of scope. Uses real measuring tools | 1.MD.A.2 | - | - | - |
| 2.MD.A.2 | Measure the length of an object twice, using length units of different lengths for the two measurements; describe how the two measurements relate to the size of the unit chosen. | out of scope. Uses real measuring tools | 2.MD.A.1, 2.MD.A.3 | - | - | - |
| 2.MD.A.3 | Estimate lengths using units of inches, feet, centimeters, and meters. | out of scope. Estimating real lengths | 2.MD.A.1 | - | - | - |
| 2.MD.A.4 | Measure to determine how much longer one object is than another, expressing the length difference in terms of a standard length unit. | out of scope. Measuring; its arithmetic is in 2.MD.B.5 | 2.MD.A.3 | - | - | - |
| 2.MD.B.5 | Use addition and subtraction within 100 to solve word problems involving lengths that are given in the same units, e.g., by using drawings (such as drawings of rulers) and equations with a symbol for the unknown number to represent the problem. | missing | 2.MD.A.4 | 2.OA.A.1, 2.MD.B.6 | numeric input, radio | 0541 |
| 2.MD.B.6 | Represent whole numbers as lengths from 0 on a number line diagram with equally spaced points corresponding to the numbers 0, 1, 2, …, and represent whole-number sums and differences within 100 on a number line diagram. | missing | none | 2.NBT.B.5 | number line, numeric input | 0540 |
| 2.MD.C.7 | Tell and write time from analog and digital clocks to the nearest five minutes, using a.m. and p.m. | out of scope. Clocks; not arithmetic, needs a new widget | 1.MD.B.3 | - | - | - |
| 2.MD.C.8 | Solve word problems involving dollar bills, quarters, dimes, nickels, and pennies, using $ and ¢ symbols appropriately. | missing | none | 2.OA.A.1, 2.NBT.A.2 | numeric input, radio | 0542 |
| 2.MD.D.9 | Generate measurement data by measuring lengths of several objects to the nearest whole unit, or by making repeated measurements of the same object. Show the measurements by making a line plot, where the horizontal scale is marked off in whole-number units. | out of scope. Measuring and line plots | none | - | - | - |
| 2.MD.D.10 | Draw a picture graph and a bar graph (with single-unit scale) to represent a data set with up to four categories. Solve simple put-together, take-apart, and compare problems using information presented in a bar graph. | out of scope. Needs charts; its arithmetic is in 2.OA.A.1 | 1.MD.C.4 | - | - | - |
| 2.G.A.1 | Recognize and draw shapes having specified attributes, such as a given number of angles or a given number of equal faces. Identify triangles, quadrilaterals, pentagons, hexagons, and cubes. | out of scope. Shapes, not arithmetic | 1.G.A.1 | - | - | - |
| 2.G.A.2 | Partition a rectangle into rows and columns of same-size squares and count to find the total number of them. | out of scope. Shapes, not arithmetic | none | - | - | - |
| 2.G.A.3 | Partition circles and rectangles into two, three, or four equal shares, describe the shares using the words halves, thirds, half of, a third of, etc., and describe the whole as two halves, three thirds, four fourths. Recognize that equal shares of identical wholes need not have the same shape. | out of scope. Shapes, not arithmetic | 1.G.A.3, 2.G.A.2 | - | - | - |

## Where the game's links differ from the source

- **K.CC.B.5**: The source link is K.CC.B.4.b, which this skill covers itself.
- **K.CC.B.4.c**: The source has no prerequisite; it relates this to K.CC.A.2. We put counting first.
- **K.CC.A.2**: The source relates it to K.CC.A.1. We order the pair.
- **K.CC.C.6**: The source relates it to K.CC.B.5. We order the pair.
- **K.OA.A.1**: The source has none. Our pictures need counting first.
- **K.OA.A.5**: The source puts it after K.OA.A.3. We keep it as the first skill because its numbers are smaller, and because players already start there.
- **K.OA.A.2**: K.OA.A.1 is the source link. K.OA.A.5 is ours: within 5 before within 10.
- **1.OA.C.5**: K.CC.B.4.c is the source link. K.OA.A.2 is ours.
- **1.OA.C.6**: The source also lists K.OA.A.2, A.3 and A.5. K.OA.A.4 already implies them.
- **1.OA.D.7**: The source has none. Our equations go to 20, so we keep 1.OA.C.6.
- **1.OA.A.1**: The source link is K.OA.A.2, which 1.OA.C.6 implies. The source relates this to 1.OA.C.6 and 1.OA.D.8; we keep both as gates.
- **1.NBT.A.1**: K.CC.A.1 is the source link, but the kindergarten counting skills are not planned. K.NBT.A.1 is ours.
- **2.OA.A.1-two-steps**: Not in the source. The stories in one step come first, then stories with three numbers, and plus and minus to 100 for the steps.
- **2.NBT.A.2**: The source has none. We put tens and ones first, which comes after counting to 120.
- **2.NBT.B.7-new-tens**: Not in the source. The problems without a new ten come first.
- **2.NBT.B.7**: 2.NBT.A.1 is the source link. 2.NBT.B.5 is ours: within 100 before within 1000.
- **2.NBT.B.9**: The source links are 1.OA.B.3 and B.4. 2.NBT.B.5 is ours, because our problems use two-digit numbers.
- **2.MD.B.6**: The source has none. The sums go to 100, so we put 2.NBT.B.5 first.
- **2.MD.B.5**: The source link is 2.MD.A.4 (measuring), which is out of scope. We use its related standards, 2.OA.A.1 and 2.MD.B.6.
- **2.MD.C.8**: The source has none; it relates this to 2.OA.A.1. Skip-counting by 5s and 10s is ours.

Where one source prerequisite already implies another, only the later one is listed.

## Audit of the 14 existing skills

Method: 5,000 problems from each generator, with every answer worked out again from the question text by a separate script, and one screenshot for each skill and widget pair in the running game on 2026-12-30.

All 70,000 marked answers are right, except in the 1.OA.B.4 dropdown (1,227 of its 5,000 problems). The faults:

| Fault | Where | Size | Story |
| --- | --- | --- | --- |
| False sentence: "12 - 10 is the same as 10 + ___", answer 2 | 1.OA.B.4 | every dropdown problem, 25% of the skill | 0503 |
| No right position on the number line, so the child is always marked wrong | 1.NBT.C.4, 1.NBT.C.5 | 8.8% and 18.1% of problems | 0507 |
| Raw markup on screen: `{?}`, `\ ?`, `$3$ tens $5$ ones` | K.OA.A.2, A.4, A.5, K.NBT.A.1, 1.OA.B.4, 1.OA.C.6, 1.NBT.B.2 | 25-50% of problems; every radio problem in K.NBT.A.1 and 1.NBT.B.2 | 0503 |
| The gap is missing from the sentence: "96 is  than 42." | 1.NBT.B.3, 1.OA.B.4 | every dropdown problem | 0503 |
| Wrong grammar: "96 is greater 42", "15 is equal than 15" | 1.NBT.B.3 | dropdown problems | 0503 |
| Hints run off the screen | 1.NBT.B.2, 1.OA.A.1, 1.OA.D.8, K.NBT.A.1 | two-line questions | 0504 |
| HINT does nothing on number lines; no hint on radio or comparison | all skills with those widgets | always | 0504 |
| Feedback wider than the screen, or on top of the last choice | 1.NBT.B.2, 1.OA.A.1 | long answers, four-line questions | 0504, 0505 |
| The right choice is nearly always the second smallest | every skill that uses `makeRadioWidget` | 97% within 0-99, 86% within 0-20, 73% within 0-10 | 0506 |
| Number line with 101 stops, 2 px apart; labels run together | 1.NBT.B.3 | every number-line problem | 0507 |
| Hint "30 is between 30 and 30" | 1.NBT.B.3 | 9% of number-line problems | 0507 |
| 10 as the given number; the standard says 1 to 9 | K.OA.A.4 | 10% | 0508 |
| Adding or taking away 0 | K.OA.A.5, K.OA.A.2 | 25%, 16% | 0508 |
| "Try making a ten first" for sums of 10 or less | 1.OA.C.6 | 16% of addition problems | 0509 |
| "regroup" in a hint; "1 tens" | 1.NBT.C.4, 1.NBT.B.2 | always; 6% | 0509 |
| No minus signs; a side over 20 | 1.OA.D.7 | always; 0.1% | 0510 |
| "1 apples", "eats 5 crayons" | 1.OA.A.1 | 6%, 4% | 0511 |

## Unlocking and saves

- **A skill opens** when its prerequisites are passed (box 2 once), and stays open. A miss still puts its box back to 0.
- **Before STORY-0502** a miss closed what depends on the skill, 11 to 17 times per 100 problems. With the full planned tree, the median player at 50% right had not seen every skill after about 3,000 problems. Now it takes about 850. The first grade 2 problem comes after about 27 problems at 80% right.
- **How often a skill is asked** depends on its box (STORY-0545). A missed skill waits longer than one just answered right, so a child who finds grade 1 hard still gets enough Kindergarten problems. The skills he is learning and the skills he knows each keep a steady part of the problems, however many there are (STORY-0550). This holds for all 36.
- **Old saves:** a skill that was asked before stays open. A new skill that comes before one of those starts passed. Other new skills start at box 0.

The simulation asks problems with the game's own priority rule. It assumes the same chance of a right answer for every skill, which is not true of a real child.
