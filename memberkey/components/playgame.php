<?php

$webnames = $this->GetData->getCFG('web_name');
$min_ofperiod_delbill = $this->GetData->getCFG('min_ofperiod_delbill');


$fullwebname = $webnames . "/";
$shortwebname = str_replace("wwww.", "", $webnames) . "/";
$webnames = str_replace("http://", "", $webnames);
$webname = str_replace("https://", "", $webnames);
$url = $this->Url->build('/', ['fullBase' => true]);
if (strpos($url, "tp:") > 0) {
    if (strpos($url, 'localhost') > 0) {
    } else {
        $url = str_replace("http:", "https:", $url);
    }
}

$session = $this->request->getsession();
$UserID = $session->read('UserID');
$net_balance = $session->read('currentCredit');

$upline = $this->GetMember->getupline2fight($UserID);
$idlottotype = $lottotype[0]['id'];
$pckeep = $this->GetMember->getlinefight($upline, $idlottotype);

if ($pckeep == 100) {


    $d = array("", "วันจันทร์", "วันอังคาร", "วันพุธ", "วันพฤหัสบดี", "วันศุกร์", "วันเสาร์", "วันอาทิตย์");
    $tc = explode(" ", $result[0]['timeclose']);
    $n = date("N", strtotime($tc[0]));
    $dmy = date("d/m/Y", strtotime($tc[0]));
    $nd = $d[$n];

    $limit_3up_half = "";
    $limit_3up_close = "";
    $limit_3tos_half = "";
    $limit_3tos_close = "";
    $limit_2up_half = "";
    $limit_2up_close = "";
    $limit_2down_half = "";
    $limit_2down_close = "";

    if (!empty($lottodialylimit)) {
        $limit_3up_half =  $lottodialylimit[0]['3up_half'];
        $limit_3up_close = $lottodialylimit[0]['3up_close'];
        $limit_3tos_half = $lottodialylimit[0]['3tos_half'];
        $limit_3tos_close = $lottodialylimit[0]['3tos_close'];
        $limit_2up_half = $lottodialylimit[0]['2up_half'];
        $limit_2up_close = $lottodialylimit[0]['2up_close'];
        $limit_2down_half = $lottodialylimit[0]['2down_half'];
        $limit_2down_close = $lottodialylimit[0]['2down_close'];
    }

    $idlottotype = $lottotype[0]['id'];
    $max = $this->GetData->getratelimit($idlottotype, $UserID);
    $onoff3down = $this->GetData->check3downbylottotype($idlottotype);
    //$lottogroup_bg = $this->GetData->getlottogroupbg($idlottotype);
    // echo 'onoff3down--->' . $onoff3down;


    if (!empty($lottodialylimitpermember)) {
        foreach ($lottodialylimitpermember as $lpm) {
            switch ($lpm['typeofbet']) {
                case "3up":
                    $v = strpos($limit_3up_close, $lpm['number']);
                    if (empty($v)) {
                        if (empty($limit_3up_close)) {
                            $limit_3up_close = $lpm['number'];
                        } else {
                            $limit_3up_close .= "," . $lpm['number'];
                        }
                    }
                    break;
                case "3tos":
                    $v = strpos($limit_3tos_close, $lpm['number']);
                    if (empty($v)) {
                        if (empty($limit_3tos_close)) {
                            $limit_3tos_close = $lpm['number'];
                        } else {
                            $limit_3tos_close .= "," . $lpm['number'];
                        }
                    }
                    break;
                case "2up":
                    $v = strpos($limit_2up_close, $lpm['number']);
                    if (empty($v)) {
                        if (empty($limit_2up_close)) {
                            $limit_2up_close = $lpm['number'];
                        } else {
                            $limit_2up_close .= "," . $lpm['number'];
                        }
                    }
                    break;
                case "2down":
                    $v = strpos($limit_2down_close, $lpm['number']);
                    if (empty($v)) {
                        if (empty($limit_2down_close)) {
                            $limit_2down_close = $lpm['number'];
                        } else {
                            $limit_2down_close .= "," . $lpm['number'];
                        }
                    }
                    break;
            }
        }
    }

    $session = $this->request->getsession();
    $User = $session->read('User');
    $UserID = $session->read('UserID');
    $UserType = $session->read('UserType');
    $UserTypeID = $session->read('UserTypeID');
    $UTID = intval($UserTypeID);
    $Credit = $session->read('credit');
    $asAgent = $session->read('asagent');


    $limitUser = [];
    array_push($limitUser, 796);
    $bypass_2up = 0;
    $bypass_3up = 1;
    $bypass_siam = 0;
    if ($idlottotype != 1) {
        foreach ($limitUser as $limit) {
            if ($UserID == $limit) {
                $bypass_2up = 1;
                $bypass_siam = 1;
            }
        }
    }
?>

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@600&display=swap" rel="stylesheet">
<style>
#kt_tab_pane_1,
#kt_tab_pane_2,
#kt_tab_pane_3,
#kt_tab_pane_4,
#area2number,
#area3number,
#area6number,
#area3down,
#area19number,
#arearunnumber,
#show3numberwin,
#show3numbertail,
#shownumber3area,
#shownumber3tailarea,
#areawins {
    display: none;
}


body {
    font-family: 'Sarabun', sans-serif;
}

.button {
    backface-visibility: hidden;
    position: relative;
    width: 44px;
    height: 44px;
    cursor: pointer;
    display: inline-block;
    white-space: nowrap;
    background: #0d83e8;
    border-radius: 5px;
    border: 0px solid #444;
    border-width: 0px 0px 0px 0px;
    padding: 10px 13px 10px 13px;
    color: #fff;
    font-size: 14px;
    font-weight: 900;
    font-style: normal
}

.button>div {
    color: #999;
    font-size: 10px;
    font-family: Helvetica Neue;
    font-weight: initial;
    font-style: normal;
    text-align: center;
    margin: 0px 0px 0px 0px
}

.button>i {
    color: #fff;
    font-size: 1em;
    border-radius: 0px;
    border: 0px solid transparent;
    border-width: 0px 0px 0px 0px;
    padding: 0px 0px 0px 0px;
    margin: 0px 0px 0px 0px;
    position: static
}

.button>.ld {
    font-size: initial
}

.btn.btn-success {
    color: #fff;
    border-color: #28a745;
    background-color: #28a745;
}

.bg-cardbg {
    background-color: #28a745;
}

.bgcolor {
    background-color: #ead8e7;
    border-radius: 5px;
    border: 1px solid #d6b5d1;
}

.bggcolor {
    background-color: #ead8e7;
}

.bgcolor1 {
    background-color: #ACD7F2;
    border-radius: 5px;
    border: 1px solid #194973;
}

.bggcolor1 {
    background-color: #ACD7F2;
}

.bgcolor2 {
    background-color: #f1f4da;
    border-radius: 5px;
    border: 1px solid #403C01;
}

.bggcolor2 {
    background-color: #f1f4da;
}

.bgcolor3 {
    background-color: #fcd1c1;
    border-radius: 5px;
    border: 1px solid #875f50;
}

.bggcolor3 {
    background-color: #fcd1c1;
}

.bgcolor4 {
    background-color: #BACDD9;
    border-radius: 5px;
    border: 1px solid #2F4673;
}

.bggcolor4 {
    background-color: #BACDD9;
}

.green {
    background-color: #b2ffd1;
    border-radius: 5px;
    border: 1px solid #00cb07;
}

.japan {
    background-image: linear-gradient(#f3cdf1, #f5d7f9);
    /* background-color: #fff3b2; */
    border-radius: 5px;
    border: 1px solid #65007e;
}

.china {
    background-image: linear-gradient(#fedbdb, #ff9494);
    /* background-color: #fff3b2; */
    border-radius: 5px;
    border: 1px solid #65007e;
}


.yellow {
    background-color: #fff3b2;
    border-radius: 5px;
    border: 1px solid #cbb000;
}

.yellow2 {
    background-color: #ffca92;
    border-radius: 5px;
    border: 1px solid #673a00;
}

.bluesky {
    background-color: #b2efff;
    border-radius: 5px;
    border: 1px solid #0063cb;
}

.ping {
    background-color: #fac0e7;
    border-radius: 5px;
    border: 1px solid #7a066d;
}


.blue {
    background-color: #c0e6fc;
    border-radius: 5px;
    border: 1px solid #027d97;
}

.noyvip {
    background-color: #fad285;
    border-radius: 5px;
    border: 1px solid #ff5000;
}

.noynormal {
    background-color: #c4fded;
    border-radius: 5px;
    border: 1px solid #00c94b;
}



.card-title-primary {
    background-image: linear-gradient(180deg, #2c7bbf, #8eaffa);
    border-radius: 0.5rem 0.5rem 0rem 0rem;
}

.card-title-pink {
    background-image: linear-gradient(180deg, #f33796, #efa0c8);
    border-radius: 0.5rem 0.5rem 0rem 0rem;
}

.card-title-lao {
    background-image: linear-gradient(271deg, #bc0030, #ffffff);
    border-radius: 0.5rem 0.5rem 0rem 0rem;
    color: #2F4673;
}

.card-title-blue {
    background-image: linear-gradient(180deg, #2b14b4, #8a8df2);
    border-radius: 0.5rem 0.5rem 0rem 0rem;
}

.card-title-lightgreen {
    background-image: linear-gradient(180deg, #179352, #6ae7a5);
    border-radius: 0.5rem 0.5rem 0rem 0rem;
}

.card-title-red {
    background-image: linear-gradient(268deg, #b10000, #fa8d93);
    border-radius: 0.5rem 0.5rem 0rem 0rem;
}

.card-title-green {
    background-image: linear-gradient(180deg, #067049, #37d174);
    border-radius: 0.5rem 0.5rem 0rem 0rem;
}

.card-title-hanoi {
    background-image: linear-gradient(271deg, #ff0000, #f2fa9b);
    border-radius: 0.5rem 0.5rem 0rem 0rem;
}

.card-title-japan {
    background-image: linear-gradient(#feabfa, #f5d7f9);
    border-radius: 0.5rem 0.5rem 0rem 0rem;
}
</style>
<div class="container fw-bolder" id="kt_docs_content_container" style="padding: 0px;">
    <div class="card">
        <?php
            $tcolor = $this->GetData->getlottotitle($result[0]['idlottotype']);
            $titlecolor = 'card-title';
            if (!empty($tcolor)) {
                $titlecolor = $tcolor;
            }
            ?>
        <div class="card-header  ribbon ribbon-end ribbon-clip <?php echo $titlecolor; ?>">

            <div class="card-title">
                <img src="<?php echo $url . "img/" . $result[0]['flag']; ?>" height="40px;">
                <label class="ps-2 text-dark"><?php echo $result[0]['lottotypename'] ?></label>
                <label class="text-dark">&nbsp;&nbsp;&nbsp;&nbsp;<?php echo $nd . " " . $dmy; ?></label>
            </div>

            <div class="ribbon-label bg-warning ">
                <label class="text-gray-900" id="timedown"></label>
                <span class="ribbon-inner bg-warning"></span>
            </div>
        </div>

        <div class="card-body text-gray-900" style="padding: 1rem;">
            <div class="row" id="playarea">
                <div class="col-lg-7 col-xs-12 pb-4  gx-2">
                    <div id="playarea1">
                        <?php
                            if ($result[0]['status'] == 1) {
                            ?>
                        <div class="p-3 <?php echo $lottotype[0]['bgcolor'] ?>">
                            <div class="btn-group" data-kt-buttons="true" data-kt-buttons-target="[data-kt-button]">

                                <label
                                    class="btn fw-bold fs-4 btn-outline-primary fw-bolder text-primary text-hover-white text-active-white btn-outline btn-active-primary active"
                                    data-kt-button="true">
                                    <input class="btn-check ่headtab " type="radio" name="method" value="1"
                                        id="headtab1">
                                    แทงเร็ว
                                </label>

                                <label
                                    class="btn fw-bold fs-4 btn-outline-primary fw-bolder text-primary text-hover-white text-active-white btn-outline btn-active-primary"
                                    data-kt-button="true">
                                    <input class="btn-check ่headtab" type="radio" name="method" checked="checked"
                                        value="2" id="headtab2">
                                    2 ตัว/3 ตัว
                                </label>
                                <label
                                    class="btn fw-bold fs-4 btn-outline-primary fw-bolder text-primary text-hover-white text-active-white btn-outline btn-active-primary"
                                    data-kt-button="true">
                                    <input class="btn-check ่headtab" type="radio" name="method" value="3"
                                        id="headtab3">
                                    เลขวิ่ง
                                </label>

                            </div>
                        </div>
                        <div id="kt_tab_pane_1" class="">
                            <div class="mt-5 p-3  <?php echo $lottotype[0]['bgcolor'] ?>">
                                <div class="row align-items-center">
                                    <div class="col-8">
                                        <img src="<?php echo $url . "img/" . $result[0]['flag']; ?>" height="40px;">
                                        <label
                                            class="ps-2 text-dark fs-3 fw-bolder"><?php echo $result[0]['lottotypename'] ?></label>
                                        <label
                                            class="text-dark ps-5 fs-3 fw-bolder"><?php echo $nd . " " . $dmy; ?></label>
                                    </div>
                                    <div class="col-4 text-end text-dark" id="timedown1"></div>
                                </div>
                                <div class="row pt-3">
                                    <div class="col-12">
                                        <div class="btn-group" data-kt-buttons="true"
                                            data-kt-buttons-target="[data-kt-button]">
                                            <label
                                                class="btn fw-bold fw-bolder fs-4 btn-outline-primary text-dark text-hover-white text-active-white btn-outline btn-active-primary active"
                                                data-kt-button="true">
                                                <input class="btn-check btnradio" type="radio" name="method"
                                                    checked="checked" value="1" id="btnradio1">
                                                2 ตัว</label>
                                            <label
                                                class="btn fw-bold fw-bolder fs-4  btn-outline-primary text-dark text-hover-white text-active-white btn-outline btn-active-primary"
                                                data-kt-button="true">
                                                <input class="btn-check btnradio" type="radio" name="method" value="2"
                                                    id="btnradio2">
                                                3 ตัว</label>
                                            <label
                                                class="btn fw-bold fs-4 fw-bolder btn-outline-primary text-dark text-hover-white text-active-white btn-outline btn-active-primary"
                                                data-kt-button="true">
                                                <input class="btn-check btnradio" type="radio" name="method" value="3"
                                                    id="btnradio3">
                                                6 กลับ</label>
                                            <label
                                                class="btn fw-bold fs-4 fw-bolder btn-outline-primary text-dark text-hover-white text-active-white btn-outline btn-active-primary"
                                                data-kt-button="true">
                                                <input class="btn-check btnradio" type="radio" name="method" value="4"
                                                    id="btnradio4">
                                                รูด-19 ประตู</label>
                                            <?php
                                                    if ($lottotype[0]['aw_3down'] == 1) {
                                                    ?>
                                            <label
                                                class="btn fw-bold fs-4 fw-bolder  btn-outline-primary text-dark text-hover-white text-active-white btn-outline btn-active-primary"
                                                data-kt-button="true">
                                                <input class="btn-check btnradio" type="radio" name="method" value="4"
                                                    id="btnradio5">
                                                3 ล่าง</label>
                                            <?php
                                                    }
                                                    ?>
                                            <label
                                                class="btn fw-bold fs-4 fw-bolder btn-outline-primary text-dark text-hover-white text-active-white btn-outline btn-active-primary"
                                                data-kt-button="true">
                                                <input class="btn-check btnradio" type="radio" name="method" value="4"
                                                    id="btnradio6">
                                                เลขวิ่ง</label>
                                            <label
                                                class="btn fw-bold fs-4 fw-bolder btn-outline-primary text-dark text-hover-white text-active-white btn-outline btn-active-primary"
                                                data-kt-button="true">
                                                <input class="btn-check btnradio" type="radio" name="method" value="4"
                                                    id="btnradio7">
                                                จับวิน
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                <?php
                                        echo $this->Form->create(null, ['url' => ['action' => 'lottopreview'], 'type' => 'post', 'class' => 'form-group', "id" => 'betnumber']);
                                        ?>
                                <input type="hidden" name="idlottodialy"
                                    value="<?php echo base64_encode($result[0]['id']); ?>">
                                <div id="area2number">
                                    <div class="row pt-2 pb-2">
                                        <div class="col-12">
                                            <a href="#" class="btn btn-success btn-sm fw-bolder" id="btndouble">+
                                                เลขเบิ้ล</a>
                                            <a href="#" class="btn btn-success btn-sm fw-bolder" id="btnbrother">+
                                                เลขพี่น้อง</a>
                                            <a href="#" class="btn btn-success btn-sm fw-bolder" id="btnsettle">+
                                                ปักหลัก</a>
                                        </div>
                                    </div>
                                    <div class="row pt-1 pb-2">
                                        <div class="row fw-bolder" id="shownumberarea">

                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col">
                                            <label class="form-label fw-bolder">ใส่เลข</label>
                                            <input text="number" name="inpnumber" class="form-control" id="inp2number">
                                        </div>
                                        <div class="col  align-self-end">
                                            <a href="#" class="btn btn-success fw-bolder btn-sm" id="flip2number"><i
                                                    class="bi bi-arrow-repeat"></i>เลขกลับ</a>
                                        </div>
                                        <div class="col">
                                            <label class="form-label fw-bolder">ใส่ราคา บน</label>
                                            <input text="number" name="priceup" class="form-control" id="price2up"
                                                value="">
                                        </div>
                                        <div class="col">
                                            <label class="form-label fw-bolder">ล่าง</label>
                                            <input text="number" name="pricedown" class="form-control" id="price2down"
                                                value="">
                                        </div>
                                    </div>
                                    <div class="row pt-1">
                                        <div class="col text-center">
                                            <a href="#" type="button" class="btn btn-danger fw-bolder btn-sm"
                                                id="insert2bill"><i class="bi bi-plus-lg"></i>เพิ่มบิล</a>
                                        </div>
                                    </div>

                                </div>
                                <!----------------------------------------------------------------->
                                <div id="area3number">
                                    <div class="row pt-2 pb-2">
                                        <div class="col-12">
                                            <a href="#" class="btn btn-primary fw-bolder btn-sm btn-sm pe-5"
                                                id="btn3double">+
                                                เลขตอง</a>&nbsp;&nbsp;&nbsp;&nbsp;
                                            <a href="#" class="btn btn-primary fw-bolder btn-sm btn-sm"
                                                id="btn3double_f">+
                                                เบิ้ลหน้า</a>
                                            <a href="#" class="btn btn-primary fw-bolder btn-sm btn-sm"
                                                id="btn3double_m">+
                                                ชุดหาม</a>
                                            <a href="#" class="btn btn-primary fw-bolder btn-sm btn-sm"
                                                id="btn3double_b">+
                                                เบิ้ลหลัง</a>
                                        </div>
                                    </div>
                                    <div class="row pt-1 pb-2">
                                        <div class="row fw-bolder" id="show3numberarea">
                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col">
                                            <label class="form-label fw-bolder">ใส่เลข</label>
                                            <input text="number" name="inp3number" class="form-control" id="inp3number">
                                        </div>
                                        <div class="col  align-self-end">
                                            <a href="#" class="btn btn-primary fw-bolder btn-sm" id="flip3number"><i
                                                    class="bi bi-arrow-repeat"></i>เลขกลับ</a>
                                        </div>
                                        <div class="col">
                                            <label class="form-label fw-bolder">ใส่ราคา ตรง</label>
                                            <input text="number" name="price3up" class="form-control" id="price3up"
                                                value="">
                                        </div>
                                        <div class="col">
                                            <label class="form-label fw-bolder">โต้ด</label>
                                            <input text="number" name="price3tos" class="form-control" id="price3tos"
                                                value="">
                                        </div>
                                    </div>
                                    <div class="row pt-1">
                                        <div class="col text-center">
                                            <a href="#" type="button" class="btn fw-bolder btn-danger btn-sm"
                                                id="insert3bill"><i class="bi bi-plus-lg"></i>เพิ่มบิล</a>
                                        </div>
                                    </div>
                                </div>
                                <!----------------------------------------------------------------->
                                <div id="area6number">
                                    <div class="row pt-5 pb-5">
                                        <div class="row" id="show3numberfilparea">
                                        </div>
                                    </div>
                                    <div class="row align-items-end">
                                        <div class="col-2">
                                            <label class="form-label fw-bolder">ใส่เลข</label>
                                            <input text="number" name="inp3number" class="form-control"
                                                id="inp3flipnumber">
                                        </div>
                                        <div class="col-2">
                                            <label class="form-label fw-bolder">ใส่ราคา บน</label>
                                            <input text="number" name="price3up" class="form-control" id="price3upflip"
                                                value="">
                                        </div>
                                        <div class="col text-start">
                                            <a href="#" type="button"
                                                class="fw-bolder align-items-end btn btn-danger btn-sm"
                                                id="insert3upfilpbill"><i class="bi bi-plus-lg"></i>เพิ่มบิล</a>
                                        </div>
                                    </div>
                                </div>
                                <!----------------------------------------------------------------->
                                <div id="area19number">
                                    <div class="row pt-5 pb-3">
                                        <div class="row" id="show16numberarea">
                                        </div>
                                    </div>
                                    <div class="row pt-2 pb-2">
                                        <div class="col-12">
                                            <div class="form-check form-check-sm form-check-inline">
                                                <input class="form-check-input" type="radio" name="number16run"
                                                    id="fontrun">
                                                <label class="form-check-label fw-bolder"
                                                    for="inlineRadio1">รูดหน้า</label>
                                            </div>
                                            <div class="form-check form-check-inline">
                                                <input class="form-check-input fw-bolder" type="radio"
                                                    name="number16run" id="backrun">
                                                <label class="form-check-label" for="inlineRadio2">รูดหลัง</label>
                                            </div>
                                            <div class="form-check form-check-inline">
                                                <input class="form-check-input fw-bolder" type="radio"
                                                    name="number16run" id="door19" checked>
                                                <label class="form-check-label" for="inlineRadio3">19 ประตู</label>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="row  align-items-end">
                                        <div class="col">
                                            <label class="form-label fw-bolder">ใส่เลข</label>
                                            <input text="number" name="inp16number" class="form-control"
                                                id="inp16number">
                                        </div>
                                        <div class="col">
                                            <label class="form-label fw-bolder">ใส่ราคา บน</label>
                                            <input text="number" name="priceup16" class="form-control" id="price2up16"
                                                value="">
                                        </div>
                                        <div class="col">
                                            <label class="form-label fw-bolder">ล่าง</label>
                                            <input text="number" name="pricedown16" class="form-control"
                                                id="price2down16" value="">
                                        </div>

                                        <div class="col text-center">
                                            <a href="#" type="button" class="btn btn-danger btn-sm fw-bolder"
                                                id="insert2bill16"><i class="bi bi-plus-lg"></i>เพิ่มบิล</a>
                                        </div>
                                    </div>
                                </div>
                                <!----------------------------------------------------------------->
                                <div id="area3down">
                                    <div class="row pt-2 pb-2">
                                        <div class="col-12">
                                            <a href="#"
                                                class="btn fw-bolder btn-outline btn-outline-dashed btn-outline-primary btn-active-light-primary btn-sm"
                                                id="btn3down">+ ใส่เลขเบิ้ล/ตอง</a>
                                        </div>
                                    </div>
                                    <div class="row pt-1 pb-2">
                                        <div class="row" id="show3downnumberarea">
                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="col">
                                            <label class="form-label fw-bolder">ใส่เลข</label>
                                            <input text="number" name="inp3downnumber" class="form-control"
                                                id="inp3downnumber">
                                        </div>
                                        <div class="col  align-self-end">
                                            <a href="#" class="btn btn-primary fw-bolder btn-sm" id="flip3downnumber"><i
                                                    class="bi bi-arrow-repeat"></i>เลขกลับ</a>
                                        </div>
                                        <div class="col">
                                            <label class="form-label fw-bolder">ใส่ราคา ล่าง</label>
                                            <input text="number" name="price3down" class="form-control" id="price3down"
                                                value="">
                                        </div>
                                    </div>
                                    <div class="row pt-1">
                                        <div class="col text-center">
                                            <a href="#" type="button" class="btn fw-bolder btn-danger btn-sm"
                                                id="insert3downbill"><i class="bi bi-plus-lg"></i>เพิ่มบิล</a>
                                        </div>
                                    </div>
                                </div>
                                <!----------------------------------------------------------------->
                                <div id="arearunnumber">
                                    <div class="row pt-5 pb-3">
                                        <div class="row" id="shownumberrun">
                                        </div>
                                    </div>
                                    <div class="row pt-5 align-items-end">
                                        <div class="col-2">
                                            <label class="form-label fw-bolder">ใส่เลข</label>
                                            <input text="number" name="inp3number" class="form-control"
                                                id="inprunnumber">
                                        </div>
                                        <div class="col-2">
                                            <label class="form-label fw-bolder">ใส่ราคา บน</label>
                                            <input text="number" name="price3up" class="form-control" id="pricerunup"
                                                value="">
                                        </div>
                                        <div class="col-2">
                                            <label class="form-label fw-bolder">ล่าง</label>
                                            <input text="number" name="price3up" class="form-control" id="pricerundown"
                                                value="">
                                        </div>
                                        <div class="col text-end">
                                            <a href="#" type="button"
                                                class=" fw-bolder align-items-end btn btn-danger btn-sm"
                                                id="insertrunbill"><i class="bi bi-plus-lg"></i>เพิ่มบิล</a>
                                        </div>
                                    </div>
                                </div>
                                <!----------------------------------------------------------------->
                                <div id="areawins">
                                    <div class="mt-5 p-3 <?php echo $lottotype[0]['bgcolor'] ?>">
                                        <div class="row">

                                            <div class="col-12  mt-3 mb-3">
                                                <div class="btn-group" data-kt-buttons="true"
                                                    data-kt-buttons-target="[data-kt-button]">
                                                    <label
                                                        class="btn fs-4 fw-bolder btn-outline-danger text-dark text-hover-white text-active-white btn-outline btn-active-danger active"
                                                        data-kt-button="true">
                                                        <input class="btn-check btnradiowin" type="radio" name="method"
                                                            checked="checked" value="1" id="btnwin2">
                                                        2 ตัว</label>
                                                    <label
                                                        class="btn fs-4 fw-bolder btn-outline-danger text-dark text-hover-white text-active-white btn-outline btn-active-danger"
                                                        data-kt-button="true">
                                                        <input class="btn-check btnradiowin" type="radio" name="method"
                                                            value="2" id="btnwin3">
                                                        3 ตัว</label>
                                                    <label
                                                        class="btn fs-4 fw-bolder btn-outline-danger text-dark text-hover-white text-active-white btn-outline btn-active-danger"
                                                        data-kt-button="true">
                                                        <input class="btn-check btnradiowin" type="radio" name="method"
                                                            value="3" id="btn3tail">
                                                        3 ตัวจับสองหาง</label>

                                                </div>
                                            </div>
                                        </div>
                                        <div class="row pb-5">
                                            <div class="col">

                                            </div>
                                        </div>

                                        <div class="row pt-2" id="show2numberwin">
                                            <div class="col">
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="checkbox" id="win2flip"
                                                        value="option1">
                                                    <label class="form-check-label fw-bolder"
                                                        for="inlineCheckbox1">เลขกลับ</label>
                                                </div>
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="checkbox" id="win2ble"
                                                        value="option2">
                                                    <label class="form-check-label fw-bolder"
                                                        for="inlineCheckbox2">ใส่เลขเบิล/ตอง</label>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="row pt-2" id="show3numberwin">
                                            <div class="col">
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="checkbox" id="win3flip"
                                                        value="option1">
                                                    <label class="form-check-label fw-bolder"
                                                        for="inlineCheckbox1">เลขกลับ</label>
                                                </div>
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="checkbox" id="win3ble"
                                                        value="option2">
                                                    <label class="form-check-label fw-bolder"
                                                        for="inlineCheckbox2">ใส่เลขเบิล/ตอง</label>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="row pt-2" id="show3numbertail">
                                            <div class="col">
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="checkbox" id="tailflip"
                                                        value="option1">
                                                    <label class="form-check-label fw-bolder"
                                                        for="inlineCheckbox1">เลขกลับ</label>
                                                </div>
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="checkbox" id="tailble"
                                                        value="option2">
                                                    <label class="form-check-label fw-bolder"
                                                        for="inlineCheckbox2">ใส่เลขเบิล/ตอง</label>
                                                </div>
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input fw-bolder" type="checkbox"
                                                        id="tailnotblefont" value="option2">
                                                    <label class="form-check-label"
                                                        for="inlineCheckbox2">ไม่เบิลหน้า</label>
                                                </div>
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="checkbox" id="tailnotstretch"
                                                        value="option2">
                                                    <label class="form-check-label fw-bolder"
                                                        for="inlineCheckbox2">ไม่เอาเลขถ่าง</label>
                                                </div>
                                                <div class="form-check form-check-inline">
                                                    <input class="form-check-input" type="checkbox" id="tailnotbleend"
                                                        value="option2">
                                                    <label class="form-check-label fw-bolder"
                                                        for="inlineCheckbox2">ไม่เบิลท้าย</label>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="row pt-2" id="shownumberwin">

                                        </div>
                                        <div class="row pt-5 align-items-end" id="shownumber2area">
                                            <div class="col-3">
                                                <label class="form-label fw-bolder">ใส่เลข</label>
                                                <input text="number" name="inpwin2number" class="form-control"
                                                    id="inpwin2number">
                                            </div>
                                            <div class="col-3">
                                                <label class="form-label fw-bolder">ใส่ราคา บน</label>
                                                <input text="number" name="price2upwin" class="form-control"
                                                    id="price2upwin" value="">
                                            </div>
                                            <div class="col-3">
                                                <label class="form-label fw-bolder">ล่าง</label>
                                                <input text="number" name="price2downwin" class="form-control"
                                                    id="price2downwin" value="">
                                            </div>
                                            <div class="col text-end">
                                                <a href="#" class=" fw-bolder align-items-end btn btn-primary btn-sm"
                                                    id="insert2upwin"><i class="bi bi-plus-lg"></i>จับเลขวิน</a>
                                            </div>
                                        </div>
                                        <div class="row pt-5 align-items-end" id="shownumber3area">
                                            <div class="col-3">
                                                <label class="form-label fw-bolder">ใส่เลข</label>
                                                <input text="number" name="inpwin3number" class="form-control"
                                                    id="inpwin3number">
                                            </div>
                                            <div class="col-3">
                                                <label class="form-label fw-bolder">ใส่ราคา บน</label>
                                                <input text="number" name="price3upwin" class="form-control"
                                                    id="price3upwin" value="">
                                            </div>
                                            <div class="col-3">
                                                <label class="form-label fw-bolder">โต๊ด</label>
                                                <input text="number" name="price3toswin" class="form-control"
                                                    id="price3toswin" value="">
                                            </div>
                                            <div class="col text-end">
                                                <a href="#" class=" fw-bolder align-items-end btn btn-primary btn-sm"
                                                    id="insert3upwin"><i class="bi bi-plus-lg"></i>จับเลขวิน</a>
                                            </div>
                                        </div>
                                        <div class="row pt-5 align-items-end" id="shownumber3tailarea">
                                            <div class="col-3">
                                                <label class="form-label fw-bolder">ใส่เลข</label>
                                                <input text="number" name="inpwin3number" class="form-control"
                                                    id="inpwin3numbertail">
                                            </div>
                                            <div class="col-3">
                                                <label class="form-label fw-bolder">ใส่ราคา บน</label>
                                                <input text="number" name="price3upwin" class="form-control"
                                                    id="price3uptail" value="">
                                            </div>
                                            <div class="col-3">
                                                <label class="form-label fw-bolder">โต๊ด</label>
                                                <input text="number" name="price3toswin" class="form-control"
                                                    id="price3tostail" value="">
                                            </div>
                                            <div class="col text-end">
                                                <a href="#" class="  fw-bolderalign-items-end btn btn-primary btn-sm"
                                                    id="insert3wintail"><i class="bi bi-plus-lg"></i>จับเลขวิน</a>
                                            </div>
                                        </div>
                                        <div id="showselectwin">

                                        </div>
                                    </div>
                                </div>

                                <div class="">
                                    <hr class="bg-primary">
                                    <div id="showselect" class="mt-2 mb-2 pb-2 ">
                                    </div>
                                </div>
                            </div>
                            <div class="pt-3">
                                <div class="row text-center pt-1">

                                    <div class="col-12">
                                        <div class="row text-center">
                                            <label class="col-sm-2  fw-bolder col-form-label">หมายเหตุ</label>
                                            <div class="col-sm-8 text-center">
                                                <input name="note" type="text" class="form-control">
                                                <label
                                                    class="ps-2 text-dark fw-bolder fs-3 text-center"><?php echo $result[0]['lottotypename'] ?></label>
                                            </div>
                                            <div class="col-sm-2">
                                                <img src="<?php echo $url . "img/" . $result[0]['flag']; ?>"
                                                    height="40px;">
                                                <label class="text-danger fw-bolder fs-4 timedownnote" id=""></label>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-12 align-self-end text-center">
                                        <label class="fs-3 fw-bolder">ยอดรวม&nbsp;</label><label
                                            class="text-primary fs-3" id="totalnumber">0</label><label
                                            class="fs-3 fw-bolder">&nbsp;บาท</label>
                                    </div>
                                </div>
                                <div class="row pt-3">
                                    <div class="col-12 text-center">
                                        <a href="#"
                                            class="btn btn-outline fw-bolder btn-outline-dashed btn-outline-primary btn-active-light-primary "
                                            id="btnnumberclear"><i class="bi bi-trash3"></i>&nbsp;ล้างข้อมูล</a>
                                        <a href="#" class="btn btn-primary  fw-bolder" id="submitnumber">บันทึก</a>
                                    </div>
                                </div>
                            </div>
                            <?php
                                    echo $this->Form->end();
                                    ?>

                        </div>
                        <!----------------------------------------------------------------->
                        <div id="kt_tab_pane_2">
                            <?php
                                    echo $this->Form->create(null, ['url' => ['action' => 'lotto23preview'], 'type' => 'post', 'class' => 'form-group', "id" => 'betnumber23']);
                                    ?>
                            <input type="hidden" name="idlottodialy"
                                value="<?php echo base64_encode($result[0]['id']); ?>">
                            <div class="mt-5 p-3 <?php echo $lottotype[0]['bgcolor'] ?>">


                                <div class="row">
                                    <div class="row align-items-center">
                                        <div class="col-8">
                                            <img src="<?php echo $url . "img/" . $result[0]['flag']; ?>" height="40px;">
                                            <label
                                                class="ps-2 text-dark fs-3 fw-bolder"><?php echo $result[0]['lottotypename'] ?></label>
                                            <label class="text-dark ps-5 fs-3"><?php echo $nd . " " . $dmy; ?></label>
                                        </div>
                                        <div class="col-4 text-end text-dark" id="timedown2"></div>
                                    </div>
                                    <div class="col-12">
                                        <table style="width: 100%;" class="mt-5 table rounded">
                                            <tr class="bg-warning ">
                                                <td style="width: 25%;padding-top:10px;padding-bottom:10px;"
                                                    class="text-center fw-bolder">
                                                    หมายเลข</td>
                                                <td style="width: 25%;" class="text-center fw-bolder">ตัวบน (บาท)</td>
                                                <td style="width: 25%;" class="text-center fw-bolder">ตัวล่าง (บาท)</td>
                                                <td style="width: 25%;" class="text-center fw-bolder">ตัวโต๊ด (บาท)</td>
                                            </tr>
                                            <tr>
                                                <td class="text-center">
                                                    <a href="#" class="btn btn-sm btn-success fw-bolder"
                                                        id="filp2up3up">กลับเลข
                                                    </a>
                                                </td>
                                                <td class="text-center">

                                                    <a href="#" class="btn btn-sm btn-success fw-bolder"
                                                        id="copyup">คัดลอกยอด</a>
                                                </td>
                                                <td class="text-center">

                                                    <a href="#" class="btn btn-sm btn-success  fw-bolder"
                                                        id="copydown">คัดลอกยอด</a>
                                                </td>
                                                <td class="text-center">
                                                    <a href="#" class="btn btn-sm btn-success fw-bolder"
                                                        id="copytos">คัดลอกยอด</a>
                                                </td>
                                            </tr>
                                            <table style="width: 100%;" id="table2up3up"></table>
                                            <table style="width: 100%;">
                                                <tr>
                                                    <td style="width: 25%;">
                                                        <input type="number" id="inp2up3up"
                                                            placeholder="<?php echo $result[0]['lottotypename']; ?>"
                                                            class="form-control fw-bolder">
                                                    </td>
                                                    <td style="width: 25%;">
                                                        <input type="number" id="inp_price_23up"
                                                            class="form-control fw-bolder" value="">
                                                    </td>
                                                    <td style="width: 25%;">
                                                        <input type="number" id="inp_price_23down"
                                                            class="form-control fw-bolder" value="">
                                                    </td>
                                                    <td style="width: 25%;">
                                                        <input type="number" id="inp_price_23tos"
                                                            class="form-control fw-bolder" value="">
                                                    </td>
                                                </tr>
                                            </table>
                                        </table>
                                    </div>
                                </div>
                            </div>
                            <!----------------------------------------------------------------->
                            <div>
                                <div class="row pt-5 ">
                                    <div class="col-12">
                                        <div class="row text-center">
                                            <label class="col-sm-2 fw-bolder">หมายเหตุ</label>
                                            <div class="col-sm-8">
                                                <input class="form-control" name="note23">
                                                <label
                                                    class="ps-2 text-dark fs-3"><?php echo $result[0]['lottotypename'] ?></label>
                                            </div>
                                            <div class="col-sm-2 text-center">
                                                <img src="<?php echo $url . "img/" . $result[0]['flag']; ?>"
                                                    height="40px;">
                                                <label class="text-danger fs-4 timedownnote" id=""></label>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="col-12 text-center fs-4">
                                        <label class=" fw-bolder">ยอดรวม&nbsp;</label><label
                                            class="text-primary  fw-bolder" id="total23">0</label>&nbsp;<label
                                            class=" fw-bolder">(บาท)</label>
                                    </div>
                                </div>
                                <div class="row pt-3">
                                    <div class="col text-center">

                                        <a href="#" id="cleartable2up3up"
                                            class="btn btn-outline fw-bolder btn-outline-dashed btn-outline-primary btn-active-light-primary ">ล้างตาราง</a>
                                        <a href="#" type="submit" id="submit23" disabled
                                            class="btn btn-primary fw-bolder">บันทึก</a>
                                    </div>
                                </div>
                            </div>



                            <?php
                                    echo $this->Form->end();
                                    ?>
                        </div>
                        <!----------------------------------------------------------------->
                        <div id="kt_tab_pane_3">
                            <?php
                                    echo $this->Form->create(null, ['url' => ['action' => 'lottorunpreview'], 'type' => 'post', 'class' => 'form-group', "id" => 'betnumberrun']);
                                    ?>
                            <input type="hidden" name="idlottodialy"
                                value="<?php echo base64_encode($result[0]['id']); ?>">
                            <div class="mt-5 p-3 <?php echo $lottotype[0]['bgcolor'] ?>">
                                <div class="row">
                                    <div class="row align-items-center">
                                        <div class="col-8">
                                            <img src="<?php echo $url . "img/" . $result[0]['flag']; ?>" height="40px;">
                                            <label
                                                class="ps-2 text-dark fw-bolder fs-3"><?php echo $result[0]['lottotypename'] ?></label>
                                            <label
                                                class="text-dark ps-5  fw-bolder fs-3"><?php echo $nd . " " . $dmy; ?></label>
                                        </div>
                                        <div class="col-4 text-end text-dark" id="timedown3"></div>
                                    </div>
                                    <div class="col-12">
                                        <table style="width: 100%;" class="mt-5">
                                            <tr class="bg-warning">
                                                <td style="width: 25%;padding-top:10px;padding-bottom:10px;"
                                                    class="text-center fw-bolder">
                                                    หมายเลข</td>
                                                <td style="width: 25%;" class="text-center fw-bolder">วิ่งตัวบน (บาท)
                                                </td>
                                                <td style="width: 25%;" class="text-center fw-bolder">วิ่งตัวล่าง (บาท)
                                                </td>
                                            </tr>
                                            <tr>
                                                <td></td>
                                                <td class="text-center"><button class="btn btn-sm btn-success fw-bolder"
                                                        id="copyrunup">คัดลอกยอด</button></td>
                                                <td class="text-center"><button class="btn btn-sm btn-success fw-bolder"
                                                        id="copyrundown">คัดลอกยอด</button></td>

                                            </tr>
                                        </table>
                                        <table style="width: 100%;" id="table4run"></table>
                                        <table style="width: 100%;">
                                            <tr>
                                                <td style="width: 25%;">
                                                    <select id="number4run" class="form-select fw-bolder">
                                                        <option value="00"></option>
                                                        <option value="0">0</option>
                                                        <option value="1">1</option>
                                                        <option value="2">2</option>
                                                        <option value="3">3</option>
                                                        <option value="4">4</option>
                                                        <option value="5">5</option>
                                                        <option value="6">6</option>
                                                        <option value="7">7</option>
                                                        <option value="8">8</option>
                                                        <option value="9">9</option>
                                                    </select>
                                                </td>
                                                <td style="width: 25%;"><input type="number" id="inp_price_runup"
                                                        class="form-control fw-bolder" value=""></td>
                                                <td style="width: 25%;"><input type="number" id="inp_price_rundown"
                                                        class="form-control fw-bolder" value=""></td>
                                            </tr>
                                        </table>
                                    </div>
                                </div>

                            </div>
                            <div>
                                <div class="col-12">
                                    <div class="row pt-5 align-items-end">
                                        <div class="col-12 text-center">
                                            <div class="row">
                                                <label class="col-2 fs-4 fw-bolder">บันทึกช่วยจำ</label>
                                                <div class="col-8">
                                                    <input class="form-control" name="noterun">
                                                    <label
                                                        class="ps-2 text-dark fs-3 fw-bolder"><?php echo $result[0]['lottotypename'] ?></label>
                                                </div>
                                                <div class="col-sm-2 text-center">
                                                    <img src="<?php echo $url . "img/" . $result[0]['flag']; ?>"
                                                        height="40px;">
                                                    <label class="text-danger fs-4 timedownnote" id=""></label>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="col-12 text-center fs-4">
                                            <label class=" fw-bolder">ยอดรวม (บาท)&nbsp;</label><label
                                                class="text-primary  fw-bolder" id="totalrun">0</label>
                                        </div>
                                    </div>
                                    <div class="row pt-3">
                                        <div class="col text-center">
                                            <a href="#" id="betnumberrunclear"
                                                class="btn btn-outline  fw-bolder btn-outline-dashed btn-outline-primary btn-active-light-primary">ล้างตาราง</a>
                                            <button id="betnumberrunsubmit" class="btn btn-primary fw-bolder">บันทึก</a>
                                        </div>
                                    </div>
                                    <?php
                                            echo $this->Form->end();
                                            ?>
                                </div>
                            </div>
                        </div>
                        <!----------------------------------------------------------------->
                        <div id="kt_tab_pane_4">
                            <?php
                                    echo $this->Form->create(null, ['url' => ['action' => 'lottowinpreview'], 'type' => 'post', 'class' => 'form-group', "id" => 'betnumberwin']);
                                    ?>
                            <input type="hidden" name="idlottodialy"
                                value="<?php echo base64_encode($result[0]['id']); ?>">

                            <div>
                                <div class="row pt-5 align-items-end">
                                    <div class="col-12 text-center">
                                        <div class="row text-center">
                                            <label class="col-2 fw-bolder">บันทึกช่วยจำ</label>
                                            <div class="col-8">
                                                <input class="form-control" name="note">
                                                <label
                                                    class="ps-2 text-dark fs-3 fw-bolder"><?php echo $result[0]['lottotypename'] ?></label>
                                            </div>
                                            <div class="col-sm-2 text-center">
                                                <img src="<?php echo $url . "img/" . $result[0]['flag']; ?>"
                                                    height="40px;">
                                                <label class="text-danger fs-4 timedownnote" id=""></label>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-12 text-center fs-4">
                                        <label class=" fw-bolder">ยอดรวม&nbsp;</label><label
                                            class="text-primary fw-bolder" id="totalwin">0</label><label
                                            class=" fw-bolder">&nbsp;บาท</label>
                                    </div>
                                </div>
                                <div class="row pt-3">
                                    <div class="col text-center">
                                        <a href="#"
                                            class="btn btn-outline fw-bolder btn-outline-dashed btn-outline-primary btn-active-light-primary"
                                            id="clearwin">ล้างตาราง</a>
                                        <a href="#" type="submit" id="submitwin" disabled
                                            class="btn btn-primary fw-bolder">บันทึก</a>
                                    </div>
                                </div>
                            </div>
                            <?php
                                    echo $this->Form->end();
                                    ?>
                        </div>
                    </div>
                    <div id="playarea2">
                    </div>
                </div>
                <?php
                            } else {
                ?>
                <div class="row" id="marketclose">
                    <div class="col-12 text-center text-danger fs-1 align-self-center">
                        ขออภัยตลาดปิด
                    </div>
                </div>
                <?php
                            }
                ?>

                <div class="col-lg-5 col-xs-12">
                    <div class="pb-2">
                        <table class="table customTable table-row-bordered  border border-bottom">
                            <tr class="border" style="background-color: #006bc4;">
                                <td colspan="2" class="text-center text-white">สถิติผลรางวัล 3 งวดล่าสุด</td>
                                <td class="text-center text-white">3 ตัวบน</td>
                                <td class="text-center text-white">2 ตัวบน</td>
                                <td class="text-center text-white">2 ตัวล่าง</td>
                            </tr>
                            <?php
                            if (!empty($lottodialyresult)) {
                                foreach ($lottodialyresult as $lrs) {
                                    $days = array("", "วันจันทร์", "วันอังคาร", "วันพุธ", "วันพฤหัสบดี", "วันศุกร์", "วันเสาร์", "วันอาทิตย์");
                                    $n = date("N", strtotime($lrs['dmy']));
                                    $d = explode("-", $lrs['dmy']);
                                    $y = intval($d[0] + 543) - 2500;
                                    $dmy = $days[$n] . " " . $d[2] . "/" . $d[1] . "/" . $y;
                                    echo '<tr class="border border-secondary border-bottom">';
                                    echo '<td class="p-3">' . $result[0]['lottotypename'] . '</td>';
                                    echo '<td>' . $dmy . '</td>';
                                    echo '<td class="text-center">' . $lrs['aw_3up'] . '</td>';
                                    echo '<td class="text-center">' . $lrs['aw_2up'] . '</td>';
                                    echo '<td class="text-center">' . $lrs['aw_2down'] . '</td>';
                                    echo '</tr>';
                                }
                            }

                            ?>
                        </table>
                    </div>

                    <?php
                    $allMemb = "";
                    foreach ($memberdata as $md) {
                        if (empty($allMemb)) {
                            $allMemb = "idmember = " . $md['id'];
                        } else {
                            $allMemb .= " or idmember = " . $md['id'];
                        }
                    }


                    $val = $this->GetData->getAllKeep($allMemb, $idlottodialy);

                    $limit = $this->GetData->getAllLineofLimit($memberdata, $idlottodialy);
                    $numberclose = $this->GetData->getnumberclose($idlottodialy);

                    ?>
                    <div class="pb-2">
                        <table class="table  border border-bottom" style="justify-content:flex-start;">
                            <tr class="text-center text-white" style="background-color: #ff7171;">
                                <td width="20%">เลขมาแรง</td>
                                <td width="40%">จ่ายครึ่ง</td>
                                <td width="40%">เลขปิดรับ</td>
                            </tr>
                            <tr class="border border-secondary border-bottom">
                                <?php
                                $bnhalf = [];
                                $bnclose = [];
                                $limits = $limit[0]['3up_limit'];
                                //จ่ายครึ่ง
                                if ($bypass_siam == 0) {
                                    foreach ($val as $V) {
                                        if ($V['typeofbet'] == '3up' && $V['bet_keep'] > ($limits / 1.2) && floatval($V['bet_keep']) < ($limits)) {
                                            array_push($bnhalf, $V['bet_number']);
                                        } elseif ($V['typeofbet'] == '3up' && $V['bet_keep'] >= ($limits)) {
                                            array_push($bnclose, $V['bet_number']);
                                        }
                                    }
                                }

                                ?>
                                <td class="p-3">3 ตัวบน</td>
                                <td width="40%" class="text-danger">
                                    <?php
                                    if (!empty($bnhalf)) {
                                        $bns = implode(", ", $bnhalf);
                                        echo $bns;
                                    }
                                    ?>
                                </td>
                                <td width="40%" class="text-danger">
                                    <?php
                                    if (!empty($lottodialylimitpermember)) {
                                        foreach ($lottodialylimitpermember as $lpm) {
                                            if ($lpm['typeofbet'] == '3up') {
                                                array_push($bnclose, $lpm['number']);
                                            }
                                        }
                                    }

                                    if ($bypass_siam == 0 || $bypass_3up == 0) {
                                        if (!empty($numberclose[0]['3up_close'])) {
                                            $xc = explode(',', $numberclose[0]['3up_close']);
                                            if (!empty($xc)) {
                                                foreach ($xc as $c) {
                                                    array_push($bnclose, $c);
                                                }
                                            }
                                        }
                                    }
                                    sort($bnclose);

                                    if (!empty($bnclose)) {
                                        $bns = implode(", ", $bnclose);
                                        echo $bns;
                                    }
                                    ?>
                                </td>
                            </tr>
                            <tr class="border border-secondary border-bottom">
                                <?php
                                $bnhalf = [];
                                $bnclose = [];
                                $limits = $limit[0]['3tos_limit'];
                                //จ่ายครึ่ง
                                if ($bypass_siam == 0) {
                                    foreach ($val as $V) {
                                        if ($V['typeofbet'] == '3tos' && $V['bet_keep'] >= ($limits / 1.2) && floatval($V['bet_keep']) < ($limits)) {
                                            array_push($bnhalf, $V['bet_number']);
                                        } elseif ($V['typeofbet'] == '3tos' && $V['bet_keep'] >= ($limits)) {
                                            array_push($bnclose, $V['bet_number']);
                                        }
                                    }
                                }

                                ?>
                                <td class="p-3">3 ตัวโต๊ด</td>
                                <td width="40%" class="text-danger">
                                    <?php
                                    if (!empty($bnhalf)) {
                                        $bns = implode(", ", $bnhalf);
                                        echo $bns;
                                    }
                                    ?>
                                </td>
                                <td width="40%" class="text-danger">
                                    <?php
                                    if (!empty($lottodialylimitpermember)) {
                                        foreach ($lottodialylimitpermember as $lpm) {
                                            if ($lpm['typeofbet'] == '3tos') {
                                                array_push($bnclose, $lpm['number']);
                                            }
                                        }
                                    }

                                    if ($bypass_siam == 0 || $bypass_3up == 0) {
                                        if (!empty($numberclose[0]['3tos_close'])) {
                                            $xc = explode(',', $numberclose[0]['3tos_close']);
                                            if (!empty($xc)) {
                                                foreach ($xc as $c) {
                                                    array_push($bnclose, $c);
                                                }
                                            }
                                        }
                                    }
                                    sort($bnclose);

                                    if (!empty($bnclose)) {
                                        $bns = implode(", ", $bnclose);
                                        echo $bns;
                                    }
                                    ?>
                                </td>
                            </tr>
                            <tr class="border border-secondary border-bottom">
                                <?php
                                $bnhalf = [];
                                $bnclose = [];
                                $limits = $limit[0]['2up_limit'];
                                //จ่ายครึ่ง
                                if ($bypass_siam == 0) {
                                    foreach ($val as $V) {

                                        if ($V['typeofbet'] == '2up' && $V['bet_keep'] >= ($limits / 1.2) && floatval($V['bet_keep']) < ($limits)) {
                                            array_push($bnhalf, $V['bet_number']);
                                        } elseif ($V['typeofbet'] == '2up' && $V['bet_keep'] >= ($limits)) {
                                            array_push($bnclose, $V['bet_number']);
                                        }
                                    }
                                }

                                ?>
                                <td class="p-3">2 ตัวบน</td>
                                <td width="40%" class="text-danger">
                                    <?php
                                    if (!empty($bnhalf)) {
                                        $bns = implode(", ", $bnhalf);
                                        echo $bns;
                                    }
                                    ?>
                                </td>
                                <td width="40%" class="text-danger">
                                    <?php
                                    if (!empty($lottodialylimitpermember)) {
                                        foreach ($lottodialylimitpermember as $lpm) {
                                            if ($lpm['typeofbet'] == '2up') {
                                                array_push($bnclose, $lpm['number']);
                                            }
                                        }
                                    }

                                    if ($bypass_siam == 0) {
                                        if (!empty($numberclose[0]['2up_close'])) {
                                            $xc = explode(',', $numberclose[0]['2up_close']);
                                            if (!empty($xc)) {
                                                foreach ($xc as $c) {
                                                    array_push($bnclose, $c);
                                                }
                                            }
                                        }
                                    }
                                    sort($bnclose);

                                    if (!empty($bnclose)) {
                                        $bns = implode(", ", $bnclose);
                                        echo $bns;
                                    }
                                    ?>
                                </td>
                            </tr>
                            <tr class="border border-secondary border-bottom">
                                <?php
                                $bnhalf = [];
                                $bnclose = [];
                                $limits = $limit[0]['2down_limit'];

                                //จ่ายครึ่ง
                                if ($bypass_siam == 0) {
                                    foreach ($val as $V) {
                                        if ($V['typeofbet'] == '2down' && floatval($V['bet_keep']) >= ($limits / 2) && floatval($V['bet_keep']) < ($limits)) {
                                            array_push($bnhalf, $V['bet_number']);
                                        } elseif ($V['typeofbet'] == '2down' && floatval($V['bet_keep']) >= ($limits)) {
                                            array_push($bnclose, $V['bet_number']);
                                        }
                                    }
                                }


                                ?>
                                <td class="p-3">2 ตัวล่าง</td>
                                <td width="40%" class="text-danger">
                                    <?php
                                    if (!empty($bnhalf)) {
                                        $bns = implode(", ", $bnhalf);
                                        echo $bns;
                                    }
                                    ?>
                                </td>
                                <td width="40%" class="text-danger">
                                    <?php
                                    if (!empty($lottodialylimitpermember)) {
                                        foreach ($lottodialylimitpermember as $lpm) {
                                            if ($lpm['typeofbet'] == '2down') {
                                                array_push($bnclose, $lpm['number']);
                                            }
                                        }
                                    }

                                    if ($bypass_siam == 0) {
                                        if (!empty($numberclose[0]['2down_close'])) {
                                            $xc = explode(',', $numberclose[0]['2down_close']);
                                            if (!empty($xc)) {
                                                foreach ($xc as $c) {
                                                    array_push($bnclose, $c);
                                                }
                                            }
                                        }
                                    }
                                    sort($bnclose);
                                    if (!empty($bnclose)) {
                                        $bns = implode(", ", $bnclose);
                                        echo $bns;
                                    }
                                    ?>
                                </td>
                            </tr>
                        </table>

                    </div>
                    <div class="pb-2">
                        <div style="overflow-x:auto;">
                            <table class="table customTable border">
                                <tr class="text-center text-white" style="background-color: #008b2c;">
                                    <td colspan="8">
                                        รายการบิลล่าสุด (แสดง 10 รายการ)
                                    </td>
                                </tr>
                                <tr class="border text-center" style="background-color: #c3f4d1;">
                                    <td>#</td>
                                    <td>เวลาแทง</td>
                                    <td>ตลาด</td>
                                    <td>อ้างอิง</td>
                                    <td>รายการ</td>
                                    <td>บาท</td>
                                    <td>ดูบิล</td>
                                    <td class="pe-1">ลบ</td>
                                </tr>
                                <?php
                                if (!empty($lottobet)) {
                                    $a = 1;
                                    foreach ($lottobet as $ltb) {

                                        $id = $ltb['id'];
                                        $lottodialy = $this->GetData->getlottodialy($ltb['idlottodialy']);

                                        $t = explode(" ", $ltb['datetimebet']);
                                        $d = explode("-", $t[0]);
                                        $tt = explode(":", $t[1]);
                                        $dmyhis = $d[2] . "/" . $d[1] . " " . $tt[0] . ":" . $tt[1];
                                        $c = $this->GetData->getcountlottobet($ltb['id']);

                                        $date1 = strtotime($lottodialy[0]['timeclose']);
                                        $date2 = strtotime(date('Y-m-d H:i:s'));
                                        $diff = $date1 - $date2;
                                        // $hours = $diff / (60 * 60); //ชม
                                        $hours = $diff / 60; //นาที


                                        echo '<tr class="border">';
                                        echo '<td class="text-center">';
                                        echo  $a;
                                        // var_dump($ltb);
                                        echo '</td>';
                                        echo '<td>' . $dmyhis . '</td>';
                                        echo '<td>' . $ltb['lottotypename'] . '</td>';
                                        echo '<td>' . $ltb['note'] . '</td>';
                                        echo '<td class="text-center">' . $c . '</td>';
                                        echo '<td class="text-end">' . number_format($ltb['bet_total'], 2) . '</td>';
                                        echo '<td><button class="btn btn-icon btn-sm showbetdetail" id="showdetail-' . $id . '" style="height:20px;width:20px;">';
                                        echo '<i class="bi bi-receipt"></i>';
                                        echo '</button></td>';
                                        echo '<td>';
                                        // echo $hours;
                                        if ($hours >= 5 && $ltb['status'] == 1) {
                                            echo '<a href=#" class="delbill" id="dellbill-' . $id . '" style="height:20px;width:20px;">';
                                            echo '<i class="bi bi-trash-fill text-danger"></i>';
                                            echo '</a>';
                                        }
                                        echo '</td>';
                                        echo '</tr>';
                                        echo '<tr style="display:none" id="row-' . $id . '">';
                                        echo '<td colspan="7"></td>';
                                        echo '</tr>';
                                        $a++;
                                    }
                                }
                                ?>
                                <tr>
                                    <td colspan="7" class="text-center">
                                        <a href="<?php echo $url; ?>sumarybet/reportbet"
                                            class="text-dark btn btn-secondary btn-sm">
                                            แสดงรายการทั้งหมด
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </div>
</div>


<!-- Modal -->
<div class="modal fade" id="showModal" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-xl">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="exampleModalLabel">รายละเอียดบิล</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body" id="showarea">
            </div>
            <div class="modal-footer">
                <button type="button" id="btnprintbill" value="" class="btn btn-success btn-sm text-start">
                    <i class="bi bi-printer"></i>พิมพ์
                </button>
                <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">ปิดหน้าต่าง</button>
            </div>
        </div>
    </div>
</div>


<!-- Modal -->
<div class="modal fade" id="showModal1" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-xl">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="exampleModalLabel">รายละเอียดบิล</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body" id="showareadl">
            </div>
            <div class="modal-footer">
                <button type="button" id="btnprintbill" value="" class="btn btn-success btn-sm text-start">
                    <i class="bi bi-printer"></i>พิมพ์
                </button>
                <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">ปิดหน้าต่าง</button>
            </div>
        </div>
    </div>
</div>

<!-- Modal -->
<div class="modal fade" id="delModal1" tabindex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
    <div class="modal-dialog ">
        <div class="modal-content">
            <div class="modal-header bg-danger">
                <h5 class="modal-title text-white" id="exampleModalLabel">ยืนยันลบบิล</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body" id="showdelarea">
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">ปิดหน้าต่าง</button>
                <button type="button" id="btndeltbill" value="" class="btn btn-danger btn-sm text-white text-start">
                    <i class="bi bi-trash"></i>ลบบิล
                </button>

            </div>
        </div>
    </div>
</div>



<script>
function getTimeRemaining(endtime) {
    const total = endtime - Date.parse(new Date());
    const seconds = Math.floor((total / 1000) % 60);
    const minutes = Math.floor((total / 1000 / 60) % 60);
    const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
    const days = Math.floor(total / (1000 * 60 * 60 * 24));
    return {
        total,
        days,
        hours,
        minutes,
        seconds
    };
}



var load = false;
var x = setInterval(function() {
    <?php

            if ($UserID == 575 || $UserID == 572 || $UserID == 576) {
                $dt = explode(' ', $result[0]['timeclose']);
                $tm = date('H:i:s', strtotime($dt[1] . " " . $result[0]['plusminus'] . " minutes"));
                $t = $dt[0] . " " . $tm;
            } else {
                $t = $result[0]['timeclose'];
            }

            ?>

    var timeclose = "<?php echo $t; ?>";
    var countDownDate = Date.parse(timeclose);
    var d = getTimeRemaining(countDownDate).days;
    var h = getTimeRemaining(countDownDate).hours;
    var m = getTimeRemaining(countDownDate).minutes;
    var s = getTimeRemaining(countDownDate).seconds;


    if (d <= 0 && h <= 0 && m <= 0 && s <= 0) {
        Swal.fire({
            html: "<br><h2 class=\"fw-bold text-danger\">หมดเวลา  ไม่สามารถแทงได้</h2>",
            icon: "error",
            buttonsStyling: false,
            confirmButtonText: "Ok",
            customClass: {
                confirmButton: "btn btn-danger"
            }
        }).then(function() {
            window.location = "<?php echo $url; ?>lotto";
        });
        clearInterval(x);
    } else {
        if (d > 0) {
            h = h + (d * 24);
        }
        $("#timedown").html("เหลือเวลาอีก  " + h + ":" + m + ":" + s);
        $("#timedown1").html("เหลือเวลาอีก  " + h + ":" + m + ":" + s);
        $("#timedown2").html("เหลือเวลาอีก  " + h + ":" + m + ":" + s);
        $("#timedown3").html("เหลือเวลาอีก  " + h + ":" + m + ":" + s);
        $("#timedown4").html("เหลือเวลาอีก  " + h + ":" + m + ":" + s);
        $(".timedownnote").html("เหลือเวลาอีก  " + h + ":" + m + ":" + s);
    }

}, 1000);

var x1 = setInterval(function() {
    var urli = '<?php echo $url; ?>lotto/chkstatus?idld=<?php echo $result[0]['id']; ?>';
    $.ajax({
        url: urli,
        success: function(data) {
            if (data != 1) {
                Swal.fire({


                    html: "<br><h2 class=\"fw-bold text-danger\">หมดเวลา  ไม่สามารถแทงได้</h2>",
                    icon: "error",
                    buttonsStyling: false,
                    confirmButtonText: "Ok",
                    customClass: {
                        confirmButton: "btn btn-danger"
                    }
                }).then(function() {
                    window.location = "<?php echo $url; ?>lotto";
                });
                clearInterval(x1);
                return;
            }
        }
    });
}, 3000);

$(document).ready(function() {

    //========================
    var nets = '<?php echo $net_balance; ?>';
    nets = parseFloat(nets);
    var balnets = parseInt(nets);

    if (nets < 0) {
        $("#submitnumber").hide();
        $("#submit23").hide();
        $("#betnumberrunsubmit").hide();
        $("#submitwin").hide();
    }

    //========================
    var numb = [];
    var billid = [];
    var totalnumber = 0;

    $("#kt_tab_pane_1").show();
    $("#kt_tab_pane_2").hide();
    $("#kt_tab_pane_3").hide();
    $("#kt_tab_pane_4").hide();
    $("#area2number").show();
    $("#area3number").hide();
    $("#area6number").hide();
    $("#area3down").hide();
    $("#area19number").hide();
    $("#arearunnumber").hide();
    $("#show3numberwin").hide();
    $("#show3numbertail").hide();
    $("#shownumber3area").hide();
    $("#shownumber3tailarea").hide();
    $("#areawins").hide();
    $("#insert3upfilpbill").prop("disabled", true);
    $("#inp2number").focus();


    //========================================
    var idbill4del = 0;
    $(".delbill").on('click', function() {
        var n = $(this).attr('id');
        var n1 = n.split("-");
        var idbill = n1[1];
        idbill4del = idbill;
        $.ajax({
            url: '<?php echo $url ?>/lotto/getbilldetail?idb=' + idbill,
            type: 'get',
            success: function(data) {
                //console.log("data=->" + data);
                $("#showdelarea").html(data);
                $("#delModal1").modal("show");
            }
        });
    });

    $("#btndeltbill").on('click', function() {

        $("#delModal1").modal("hide");

        var actionUrl = "<?php echo $url; ?>lotto/chkidtytimeclose?idbill=" + idbill4del;
        $.ajax({
            type: "get",
            url: actionUrl,
            success: function(data) {
                console.log("cancel response data->" + data);
                if (data == 'del') {
                    var actionUrl = "<?php echo $url; ?>lotto/cancelbill?id=" + idbill4del;
                    console.log("Click to cancel bill.");
                    $.ajax({
                        type: "get",
                        url: actionUrl,
                        success: function(data) {
                            console.log("cancel response data->" + data);
                            if (data == 'success') {
                                Swal.fire({
                                    html: "<br><h2 class=\"fw-bold text-success\">ลบบิลเรียบร้อย</h2>",
                                    icon: "success",
                                    buttonsStyling: false,
                                    confirmButtonText: "Ok",
                                    customClass: {
                                        confirmButton: "btn btn-success"
                                    }
                                }).then(function() {
                                    location.reload();
                                });
                            }
                        }
                    });
                } else {
                    Swal.fire({
                        html: "<br><h2 class=\"fw-bold text-danger\">หมดเวลา  ไม่สามารถลบบิลได้</h2>",
                        icon: "error",
                        buttonsStyling: false,
                        confirmButtonText: "Ok",
                        customClass: {
                            confirmButton: "btn btn-danger"
                        }
                    });
                }
            }
        });


    });

    //======================================
    $(".่headtab").click(function() {
        var id = $(this).attr('id');
        if (numb.length > 0) {
            var v = confirm(
                "ข้อมูลที่ยังไม่บันทึกจะหายไปทันที กรุณายืนยันที่จะเปลี่ยนอีกครั้ง");
            if (v == true) {
                numb = [];
                $("#shownumberarea").html("");
                $("#show3numberarea").html("");
                $("#show3numberfilparea").html("");
                $("#show16numberarea").html("");
                $("#shownumberrun").html("");
            }
        }
        switch (id) {
            case "headtab1":
                $("#kt_tab_pane_1").show();
                $("#kt_tab_pane_2").hide();
                $("#kt_tab_pane_3").hide();
                $("#kt_tab_pane_4").hide();
                break;
            case "headtab2":
                $("#kt_tab_pane_1").hide();
                $("#kt_tab_pane_2").show();
                $("#kt_tab_pane_3").hide();
                $("#kt_tab_pane_4").hide();
                break;
            case "headtab3":
                $("#kt_tab_pane_1").hide();
                $("#kt_tab_pane_2").hide();
                $("#kt_tab_pane_3").show();
                $("#kt_tab_pane_4").hide();
                break;
            case "headtab4":
                $("#kt_tab_pane_1").hide();
                $("#kt_tab_pane_2").hide();
                $("#kt_tab_pane_3").hide();
                $("#kt_tab_pane_4").show();
                break;
        }
    });

    $(".btnradio").click(function() {
        var id = $(this).attr('id');
        if (numb.length > 0) {
            var v = confirm(
                "ข้อมูลที่ยังไม่บันทึกจะหายไปทันที กรุณายืนยันที่จะเปลี่ยนอีกครั้ง");
            if (v == true) {
                numb = [];
                $("#shownumberarea").html("");
                $("#show3numberarea").html("");
                $("#show3numberfilparea").html("");
                $("#show16numberarea").html("");
                $("#shownumberrun").html("");
            }
        }
        switch (id) {
            case "btnradio1":
                $("#area2number").show();
                $("#area3number").hide();
                $("#area6number").hide();
                $("#area19number").hide();
                $("#area3down").hide();
                $("#arearunnumber").hide();
                $("#areawins").hide();
                $("#inp2number").focus();
                break;
            case "btnradio2":
                $("#area2number").hide();
                $("#area3number").show();
                $("#area6number").hide();
                $("#area19number").hide();
                $("#area3down").hide();
                $("#arearunnumber").hide();
                $("#areawins").hide();
                $("#inp3number").focus();
                break;
            case "btnradio3":
                $("#area2number").hide();
                $("#area3number").hide();
                $("#area6number").show();
                $("#area19number").hide();
                $("#area3down").hide();
                $("#arearunnumber").hide();
                $("#areawins").hide();
                $("#inp3flipnumber").focus();
                break
            case "btnradio4":
                $("#area2number").hide();
                $("#area3number").hide();
                $("#area6number").hide();
                $("#area19number").show();
                $("#area3down").hide();
                $("#arearunnumber").hide();
                $("#areawins").hide();
                $("#inp16number").focus();
                break
            case "btnradio5":
                $("#area2number").hide();
                $("#area3number").hide();
                $("#area6number").hide();
                $("#area19number").hide();
                $("#area3down").show();
                $("#arearunnumber").hide();
                $("#areawins").hide();
                $("#inp3downnumber").focus();
                break
            case "btnradio6":
                $("#area2number").hide();
                $("#area3number").hide();
                $("#area6number").hide();
                $("#area19number").hide();
                $("#area3down").hide();
                $("#arearunnumber").show();
                $("#shownumber3area").hide();
                $("#shownumber3tailarea").hide();
                $("#areawins").hide();
                $("#inprunnumber").focus();
                break
            case "btnradio7":
                $("#area2number").hide();
                $("#area3number").hide();
                $("#area6number").hide();
                $("#area19number").hide();
                $("#area3down").hide();
                $("#arearunnumber").hide();
                $("#shownumber3area").hide();
                $("#shownumber3tailarea").hide();
                $("#areawins").show();
                // $("#inprunnumber").focus();
                break
        }

    });

    $(".btnradiowin").click(function() {
        var id = $(this).attr('id');
        switch (id) {
            case "btnwin2":
                $("#show2numberwin").show();
                $("#show3numberwin").hide();
                $("#show3numbertail").hide();
                $("#shownumber2area").show();
                $("#shownumber3area").hide();
                $("#shownumber3tailarea").hide();
                break
            case "btnwin3":
                $("#show2numberwin").hide();
                $("#show3numberwin").show();
                $("#show3numbertail").hide();
                $("#shownumber2area").hide();
                $("#shownumber3area").show();
                $("#shownumber3tailarea").hide();
                break
            case "btn3tail":
                $("#show2numberwin").hide();
                $("#show3numberwin").hide();
                $("#show3numbertail").show();
                $("#shownumber2area").hide();
                $("#shownumber3area").hide();
                $("#shownumber3tailarea").show();
                break
        }
    });

    function chkdoublenumber(n) {
        var chk = "";
        for (i = 0; i < numb.length; i++) {
            if (numb[i][0] == n) {
                chk = n;
                break;
            }
        }
        return chk
    }

    function shuffle(string) {

        var parts = string.split('');
        for (var i = parts.length; i > 0;) {
            var random = parseInt(Math.random() * i);
            var temp = parts[--i];
            parts[i] = parts[random];
            parts[random] = temp;
        }
        return parts.join('');

    }

    $("#btnbrother").click(function() {
        var id = 0;
        var dub = ["01", "12", "23", "34", "45", "56", "67", "78", "89", "90"];
        $.each(dub, function(key, value) {
            //******
            // console.log("count->numb->" + numb.length);
            id = numb.length;
            var ns = chkdoublenumber(value);
            if (ns.length == 0) {
                var btn =
                    '<div class="col-1 pt-1 pb-1 gx-2 btndouble"><a href="#" class="btn btn2number btn-icon btn-success gx-2" data-value="' +
                    value + '" id="btn-' + id + '">' + value + "</a></div>";
                var d = [id, "1", "add", value];
                $("#btndouble").prop("disabled", true);
                numb.push(d);
                $("#shownumberarea").append(btn);
                $("#btn-" + id).bind("click", function(e) {
                    e.preventDefault();
                    var n = $(this).attr('id');
                    var n1 = n.split('-');
                    var id = n1[1];
                    //console.log("id->" + id);
                    if (d[id, 1] == "1") {
                        $("#btn-" + id).removeClass("btn-success");
                        $("#btn-" + id).addClass("btn-secondary text-muted");
                        $("#btn-" + id).data("value", "");
                        d[id, 1] = "0";
                    } else {
                        $("#btn-" + id).removeClass(
                            "btn-secondary text-muted");
                        $("#btn-" + id).addClass("btn-success");
                        $("#btn-" + id).data("value", value);
                        d[id, 1] = "1";
                    }
                });
            }
            // console.log("d->" + d);
        });
        return false;
    });


    $("#btndouble").click(function() {
        var id = 0;
        var dub = ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"];
        $.each(dub, function(key, value) {
            //******
            // console.log("count->numb->" + numb.length);
            id = numb.length;
            var ns = chkdoublenumber(value);
            if (ns.length == 0) {
                var btn =
                    '<div class="col-1 pt-1 pb-1 gx-2 btndouble"><a href="#" class="btn btn2number btn-icon btn-success gx-2" data-value="' +
                    value + '" id="btn-' + id + '">' + value + "</a></div>";
                var d = [id, "1", "double", value];
                $("#btndouble").prop("disabled", true);
                numb.push(d);
                $("#shownumberarea").append(btn);
                $("#btn-" + id).bind("click", function(e) {
                    e.preventDefault();
                    var n = $(this).attr('id');
                    var n1 = n.split('-');
                    var id = n1[1];
                    //console.log("id->" + id);
                    if (d[id, 1] == "1") {
                        $("#btn-" + id).removeClass("btn-success");
                        $("#btn-" + id).addClass("btn-secondary text-muted");
                        $("#btn-" + id).data("value", "");
                        d[id, 1] = "0";
                    } else {
                        $("#btn-" + id).removeClass(
                            "btn-secondary text-muted");
                        $("#btn-" + id).addClass("btn-success");
                        $("#btn-" + id).data("value", value);
                        d[id, 1] = "1";
                    }
                });
            }
            // console.log("d->" + d);
        });
        return false;
    });

    var paste = false;
    $("#inp2number").on("paste", function(e) {
        paste = true;
        var vs = [];
        var content = '';
        if (isIE()) {
            content = window.clipboardData.getData('text');
        } else {
            content = e.originalEvent.clipboardData.getData('text/plain');
        }


        content = content + " ";
        var v = content.match(/\d+/g);
        for (i = 0; i < v.length; i++) {
            console.log("v->" + v[i] + " length->" + v[i].length);
            if (v[i].length == 2) {
                vs.push(v[i]);
            } else if (v[i].length > 2 && v[i].length % 2 === 0) {
                var w = v[i].split('');
                var nw = '';
                for (j = 0; j < w.length; j++) {
                    if (nw.length == 0) {
                        nw = w[j].toString();
                    } else if (nw.length == 1) {
                        nw = nw + w[j].toString();
                        vs.push(nw);
                        nw = '';
                    }
                }
            }
        }

        var id = 0;
        if (vs.length > 0) {
            $.each(vs, function(index, value) {
                if (value.length == 2) {
                    id = numb.length;
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 1887 "><a href="#" class="btn btn2number btn-icon btn-success gx-2" data-value="' +
                        value + '"   id="btn-' + id + '">' + value +
                        "</a></div>";
                    var d = [id, "1", "add", value];
                    numb.push(d);
                    $("#shownumberarea").append(btn);
                    $("#btn-" + id).bind("click", function(e) {
                        e.preventDefault();
                        var n = $(this).attr('id');
                        var n1 = n.split('-');
                        var id = n1[1];
                        if (d[id, 1] == "1") {
                            $("#btn-" + id).removeClass("btn-success");
                            $("#btn-" + id).addClass(
                                "btn-secondary text-muted");
                            d[id, 1] = "0";
                        } else {
                            $("#btn-" + id).removeClass(
                                "btn-secondary text-muted");
                            $("#btn-" + id).addClass("btn-success");
                            d[id, 1] = "1";
                        }
                    });
                } else {
                    var btn1 =
                        '<div class="col-1 pt-1 pb-1 gx-2 1912"><a href="#" class="btn btn2number btn-icon btn-danger gx-2" data-value="' +
                        value + '"   id="btn-' + id + '">' + value +
                        "</a></div>";
                    $("#shownumberarea").append(btn1);
                }
            });
        }
    });

    function isIE() {
        var ua = window.navigator.userAgent;
        return ua.indexOf('MSIE ') > 0 || ua.indexOf('Trident/') > 0 || ua.indexOf('Edge/') > 0
    }

    $("#inp2number").keyup(function(e) {
        // console.log("inp2number.keyup");
        if (paste == false) {
            var id = 0;
            var v = $(this).val();
            const vs = [];
            if ($.isNumeric(v)) {
                if (v.length >= 2) {
                    var k = v.indexOf(' ');
                    if (k == -1) {
                        if (v.length > 2) {
                            $("#inp2number").val('');
                            var cc = v.substring(0, 2);
                            var v1 = v.replace(cc, "");
                            $("#inp2number").val(v1);
                            v = cc;
                        } else {
                            $("#inp2number").val('');
                        }

                        id = numb.length;

                        var btn =
                            '<div class="col-1 pt-1 pb-1 gx-2 1948"><a href="#" class="btn btn2number btn-icon btn-success gx-2" data-value="' +
                            v + '"   id="btn-' + id + '">' + v + "</a></div>";
                        var d = [id, "1", "add", v];
                        numb.push(d);
                        $("#shownumberarea").append(btn);
                        $("#btn-" + id).bind("click", function(e) {
                            e.preventDefault();
                            var n = $(this).attr('id');
                            var n1 = n.split('-');
                            var id = n1[1];
                            if (d[id, 1] == "1") {
                                $("#btn-" + id).removeClass("btn-success");
                                $("#btn-" + id).addClass("btn-secondary text-muted");
                                d[id, 1] = "0";
                            } else {
                                $("#btn-" + id).removeClass("btn-secondary text-muted");
                                $("#btn-" + id).addClass("btn-success");
                                d[id, 1] = "1";
                            }
                        });
                    }
                }
            }

            if (e.keyCode == 32) {
                f_flip2number();
                $("#inp2number").val('');
            }
            if (e.keyCode == 13) {
                $("#price2up").val('');
                $("#price2up").focus();
            }
        }

        if (paste == true) {
            $("#inp2number").val('');
            paste = false;
        }
        return false;
    });


    function f_flip2number() {
        a = [];

        for (i = 0; i < numb.length; i++) {
            x = 0;
            console.log("numb->" + numb);
            if (numb[i][2] == 'add' && numb[i][1] == 1) {
                var w = numb[i][3].split('');
                //console.log("w->" + w);
                if (w[0] != w[1]) {
                    var nw = w[1].toString() + w[0].toString();
                    a.push(nw);
                }
            }
        }


        for (i = 0; i < a.length; i++) {
            var id = 0;
            var t = false
            var v = a[i];
            if (t == false) {
                id = numb.length;
                var btn =
                    '<div class="col-1 pt-1 pb-1 gx-2 2013"><a href="#" class="btn btn2number  btn-icon btn-success gx-2" data-value="' +
                    v + '"   id="btn-' + id + '">' + v + "</a></div>";
                var d = [id, "1", "add", v];
                numb.push(d);
                $("#shownumberarea").append(btn);
                $("#btn-" + id).bind("click", function(e) {
                    e.preventDefault();
                    var n = $(this).attr('id');
                    var n1 = n.split('-');
                    var id = n1[1];
                    var v = $(this).attr("data-value");
                    for (g = 0; g < numb.length; g++) {
                        if (numb[g][0] == id) {
                            if (numb[g][1] == "1") {
                                $("#btn-" + id).removeClass("btn-success");
                                $("#btn-" + id).addClass("btn-secondary text-muted");
                                numb[g][1] = "0";
                            } else {
                                $("#btn-" + id).removeClass("btn-secondary text-muted");
                                $("#btn-" + id).addClass("btn-success");
                                numb[g][1] = "1";
                            }
                        }
                    }
                });
            }
        }
    }



    $("#flip2number").focus(function() {
        $("#price2up").val('');
        $("#price2up").focus();
    });

    $("#flip2number").click(function() {
        f_flip2number();
        // return false;
    });

    $("#price2up").keyup(function(e) {
        if (e.keyCode == 13) {
            $("#price2down").val('');
            $("#price2down").focus();
        }
    });

    $("#price2down").keyup(function(e) {
        if (e.keyCode == 13) {
            f_insert2bill();
            return false;
        }
    });

    var gf = 0;
    var inp2billready = false;
    $("#insert2bill").click(function() {
        f_insert2bill();
        return false;
    });

    var insert2bill_f = true;
    $("#insert2bill").focus(function() {
        if (insert2bill_f && numb.length > 0) {
            insert2bill_f = false;
            f_insert2bill();
            //$("#inp2number").focus();
        } else {
            insert2bill_f = true;
        }
    });



    function f_insert2bill() {

        var price2up = $("#price2up").val();
        var price2down = $("#price2down").val();

        if (price2up.length == 0) {
            price2up = 0;
        } else {
            price2up = parseInt(price2up);
        }
        if (price2down.length == 0) {
            price2down = 0;
        } else {
            price2down = parseInt(price2down);
        }
        var q = numb.length;

        //===============================
        var max2up = <?php echo $max[0]['2up_max'] ?>;
        var max2down = <?php echo $max[0]['2down_max'] ?>;
        var work = true;
        var htmlmsg = "";

        if (isNaN(price2up) || isNaN(price2down)) {
            htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทงให้ถูกต้อง";
            work = false;
        }

        if (parseInt(price2up) > parseInt(max2up) || parseInt(price2down) > parseInt(max2down)) {
            htmlmsg = "จำนวนเงินที่แทงสูงกว่ายอดแทงสูงสุด";
            work = false;
        }

        if (parseInt(price2up) == 0 && parseInt(price2down) == 0) {
            htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
            work = false;
        }

        if (balnets < 0) {
            work = false;
            htmlmsg = 'วงเงินเครดิทพนันหมด! กรุณาตรวจสอบ';
        }


        if (work == false) {

            Swal.fire({
                html: "<br><h2 class=\"fw-bold text-danger\">gf->" + gf + " ," + htmlmsg + "</h2>",
                icon: "error",
                buttonsStyling: false,
                confirmButtonText: "Ok",
                customClass: {
                    confirmButton: "btn btn-danger"
                }
            });
            gf++;
            work = true;
            return false;
        } else {
            if (q > 0 && work == true) {


                var t = [];
                for (i = 0; i < numb.length; i++) {
                    console.log("numb[" + i + "]->" + numb[i][0] + "," +
                        numb[i][1] + "," + numb[i][2] + "," + numb[i][3]);
                    if (numb[i][1] == "1" && numb[i][3].toString().length == 2) {
                        t.push(numb[i][3]);
                    }
                }

                var tobet = t.join(" , ");
                var idb = billid.length;
                var htmlarea = '<div class="row pt-2 pb-2 fs-4" id="billnumberarea-' + idb + '">';
                htmlarea += '<div class="col-3 text-center ">';
                htmlarea += "<label class=\"text-primary\">2 ตัว</label><br>";
                htmlarea += "<label class=\"text-danger\">บน X ล่าง</label><br>";
                htmlarea += "<label class=\"text-primary\">";
                if (price2up.toString().length > 0) {
                    htmlarea += price2up;
                } else {
                    htmlarea += '0';
                }
                htmlarea += " x ";
                if (price2down.toString().length > 0) {
                    htmlarea += price2down;
                } else {
                    htmlarea += '0'
                }
                var total_price2up = t.length * price2up;
                var total_price2down = t.length * price2down;

                htmlarea += "</label>";
                htmlarea += "</div>";
                htmlarea += '<div class="col-7 text-start bg-white border border-gray-400">' +
                    tobet +
                    '</div>';
                htmlarea += '<div class="col-2 align-self-center">';
                htmlarea += '<a href="#" class="btn btn-icon" id="editbillnumber-' +
                    idb + '"><i class="bi bi-pencil-square fs-3"></i></a>';
                htmlarea += '&nbsp;<a href="#" class="btn btn-icon" id="billnumber-' +
                    idb + '"><i class="bi bi-trash fs-3 text-danger"></i></a>';
                htmlarea += '</div>';

                htmlarea += '<input type="hidden" name="bettype[]" value="2number">';
                htmlarea += '<input type="hidden" name="price[]" value="' + price2up + 'x' +
                    price2down +
                    '">';
                htmlarea += '<input type="hidden" name="number[]" value="' + t + '">';
                htmlarea += '</div>';
                $("#showselect").append(htmlarea);
                //=========================================================

                var tt = [t];
                var e = {
                    "idbill": idb,
                    "type": "2number",
                    "price2up": price2up,
                    "price2down": price2down,
                    "total_proice2up": total_price2up,
                    "total_price2down": total_price2down,
                    "number": tt
                };
                billid.push(e);

                $("#shownumberarea").html("");
                numb = [];
                totalnumber = totalnumber + (total_price2up + total_price2down);
                $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                $("#btndouble").prop("disabled", false);
                $("#billnumber-" + idb).bind("click", function(e) {
                    e.preventDefault();
                    totalnumber = totalnumber - (total_price2up + total_price2down);
                    $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                    $("#billnumberarea-" + idb).remove();
                });
                $("#price2up").val('');
                $("#price2down").val('');
                $("#inp2number").focus();

                if (balnets < totalnumber) {
                    Swal.fire({
                        html: "<br><h2 class=\"fw-bold text-danger\">ยอดแทงสูงกว่าเครดิทพนันที่มี</h2>",
                        icon: "error",
                        buttonsStyling: false,
                        confirmButtonText: "Ok",
                        customClass: {
                            confirmButton: "btn btn-danger"
                        }
                    });
                }

            }
        }
    }



    $("#insert2bill").click(function() {
        f_insert2bill();
        return false;
    });

    var insert2bill_f = true;
    $("#insert2bill").focus(function() {
        if (insert2bill_f && numb.length > 0) {
            insert2bill_f = false;
            f_insert2bill();
            //$("#inp2number").focus();
        } else {
            insert2bill_f = true;
        }
    });



    $("#btnnumberclear").click(function() {
        $("#shownumberarea").html("");
        $("#show16numberarea").html("");
        $("#show3downnumberarea").html("");
        $("#show3numberfilparea").html("");
        $("#shownumberrun").html("");
        $("#inp2number").val('');
        $("#inp3number").val('');
        $("#inp3flipnumber").val('');
        $("#price2up").val(0);
        $("#price2down").val(0);
        $("#price3up").val(0);
        $("#price3tos").val(0);
        $("#btndouble").prop("disabled", false);
        $("#btn3double").prop("disabled", false);
        return false;
    });


    // $("#betnumber").submit(function() {
    $("#submitnumber").click(function() {
        // var form = $(this);
        // var f = form.serialize();

        var t = $("#totalnumber").text();
        var n = t.replace(",", "");
        var totalnumber = parseFloat(n);
        //console.log("totalnumber=====>" + totalnumber);
        if (balnets < totalnumber) {
            work = false;
            htmlmsg = 'วงเงินเครดิทพนันไม่พอ!<br>กรุณาตรวจสอบ';

            Swal.fire({
                html: "<br><h2 class=\"fw-bold text-danger\">" + htmlmsg + "</h2>",
                icon: "error",
                buttonsStyling: false,
                confirmButtonText: "Ok",
                customClass: {
                    confirmButton: "btn btn-danger"
                }
            });
            return;

        } else {


            var f = $("#betnumber").serializeArray();
            $.ajax({
                url: '<?php echo $url ?>/lotto/lottopreview',
                type: 'post',
                data: f,
                headers: {
                    'X-CSRF-Token': $('[name="_csrfToken"]').val()
                },
                success: function(data) {
                    //===================================
                    $("#playarea1").hide();
                    $("#playarea2").html(data);
                    $("#playarea2").show();
                }
            });
        }
        return false;
    });


    //===================================================================================
    // 3ตัว
    //===================================================================================
    $("#inp3number").keyup(function(e) {
        if (paste == false) {
            var v = $(this).val();
            if ($.isNumeric(v)) {
                if (v.toString().length >= 3) {
                    if (v.toString().length > 3) {
                        var cc = v.substring(0, 3);
                        var v1 = v.replace(cc, "");
                        $(this).val(v1);
                        v = cc;
                    }
                    var id = numb.length;
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 2324"><a href="#" class="btn btn3number btn-icon btn-primary gx-2" data-value="' +
                        v + '"   id="btn-' + id + '">' + v + "</a></div>";
                    var d = [id, "1", "add", v];
                    numb.push(d);
                    $("#show3numberarea").append(btn);
                    $("#btn-" + id).bind("click", function(e) {
                        e.preventDefault();
                        var n = $(this).attr('id');
                        var n1 = n.split('-');
                        var id = n1[1];
                        var v = $(this).attr("data-value");
                        if (d[v, 1] == "1") {
                            $("#btn-" + id).removeClass("btn-primary");
                            $("#btn-" + id).addClass("btn-secondary text-muted");
                            d[v, 1] = "0";
                        } else {
                            $("#btn-" + id).removeClass("btn-secondary text-muted");
                            $("#btn-" + id).addClass("btn-primary");
                            d[v, 1] = "1";
                        }
                    });
                    $("#inp3number").val('');
                }
            }

            if (e.keyCode == 32) {
                f_flip3number();
                $("#inp3number").val('');
            }
            if (e.keyCode == 13) {
                $("#price3up").val('');
                $("#price3up").focus();
            }
        }

        if (paste == true) {
            $("#inp3number").val('');
            paste = false;
        }
        return false;
    });

    var paste = false;
    $("#inp3number").on("paste", function(e) {
        paste = true;
        var content = '';
        var vs = [];
        if (isIE()) {
            content = window.clipboardData.getData('text');
        } else {
            content = e.originalEvent.clipboardData.getData('text/plain');
        }

        content = content + " ";
        var v = content.match(/\d+/g);
        for (i = 0; i < v.length; i++) {
            console.log("v->" + v[i] + " ,length->" + v[i].length);
            if (v[i].length == 3) {
                vs.push(v[i]);
            } else if (v[i].length > 3 && v[i].length % 3 === 0) {
                console.log("หารสามลงตัว");
                var w = v[i].split('');
                var nw = '';
                for (j = 0; j < w.length; j++) {
                    nw = nw + w[j].toString();
                    if (nw.length == 3) {
                        vs.push(nw);
                        nw = '';
                    }
                }

            }
        }

        //content = content + " ";
        //console.log("content->" + content);
        //var v = "";
        //var s = 0;
        //for (i = 0; i < content.length; i++) {
        //    if (content[i] == "," || content[i] == " " || content[i] == "\n" || content[
        //            i] == "-" ||
        //       content[i] == "." || content[i] == "+" || content[i] == "/" || content[i] ==
        //        "=" ||
        //        content[i] == "_" || content[i] == "*") {
        //        v = content.substring(s, i);
        //        v = v.replace("\r", "");
        //        v = v.replace("\n", "");
        //        v = v.replace(",", "");
        //        v = v.replace(" ", "");
        //        v = v.replace(/\u200B/g, "");
        //        if ($.isNumeric(v)) {
        //            vs.push(v);
        //            console.log("2389.push->" + v);
        //        }
        //        s = i + 1;
        //    }
        // }

        // console.log("vs=>" + vs + ",len->" + vs.length);

        if (vs.length > 0) {
            $.each(vs, function(index, value) {
                console.log("index->" + index + ",value=>" + value);
                if (value.toString().length == 3) {
                    console.log("value=>" + value);
                    var id = numb.length;
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 2403 "><a href="#" class="btn btn3number btn-icon btn-primary gx-2" data-value="' +
                        value + '"   id="btn-' + id + '">' + value +
                        "</a></div>";
                    var d = [id, "1", "add", value];

                    numb.push(d);
                    $("#show3numberarea").append(btn);
                    $("#btn-" + id).bind("click", function(e) {
                        e.preventDefault();
                        var n = $(this).attr('id');
                        var n1 = n.split('-');
                        var id = n1[1];
                        var v = $(this).attr("data-value");
                        if (d[value, 1] == "1") {
                            $("#btn-" + id).removeClass("btn-primary");
                            $("#btn-" + id).addClass(
                                "btn-secondary text-muted");
                            d[value, 1] = "0";
                        } else {
                            $("#btn-" + id).removeClass(
                                "btn-secondary text-muted");
                            $("#btn-" + id).addClass("btn-primary");
                            d[value, 1] = "1";
                        }
                    });
                } else {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 2425"><a href="#" class="btn btn3number btn-icon btn-danger gx-2" data-value="' +
                        value + '"   id="btn-' + value + '">' + value +
                        "</a></div>";
                    $("#show3numberarea").append(btn);
                }
            });
        }

        console.log("Numb->" + numb);
    });


    $("#btnnumberclear").click(function() {
        numb = [];
        var idb = billid.length;
        for (a = 0; a < idb; a++) {
            $("#bill3numberarea-" + a).remove();
        }
        billid = [];
        total3number = 0;
        $("#show3numberarea").html("");
        $("#inp3number").val('');
        $("#3priceup").val(0);
        $("#3pricedown").val(0);
        $("#btn3double").prop("disabled", false);
        $("#inp3number").focus();
        return false;
    });

    $("#btn3double").click(function() {
        var dub = ["000", "111", "222", "333", "444", "555", "666", "777", "888", "999"];
        $.each(dub, function(key, value) {
            var ns = chkdoublenumber(value);
            if (ns.toString().length == 0) {
                var id = numb.length;
                var btn =
                    '<div class="col-1 pt-1 pb-1 gx-2 btndouble"><a href="#"class="btn btn2number btn-icon btn-primary gx-2" data-value="' +
                    value + '" id="btn-' + id + '">' + value + "</a></div>";

                var d = [id, "1", "double", value];
                $("#btn3double").prop("disabled", true);
                numb.push(d);
                $("#show3numberarea").append(btn);
                $("#btn-" + id).bind("click", function(e) {
                    e.preventDefault();
                    if (d[id, 1] == "1") {
                        $("#btn-" + id).removeClass("btn-primary");
                        $("#btn-" + id).addClass(
                            "btn-secondary text-muted");
                        $("#btn-" + id).data("value", "");
                        d[id, 1] = "0";
                    } else {
                        $("#btn-" + id).removeClass(
                            "btn-secondary text-muted");
                        $("#btn-" + id).addClass("btn-primary");
                        $("#btn-" + id).data("value", value);
                        d[id, 1] = "1";
                    }
                });
            }
        });
        return false;
    });

    $("#btn3double_f").click(function() {
        var dub = ["112", "221", "113", "331", "114", "441", "115", "551", "116", "661",
            "117", "771", "118", "881", "119", "991", "110", "001", "223", "332",
            "224", "442", "225", "552", "226", "662", "227", "772", "228", "882",
            "229", "992", "220", "002", "334", "443", "335", "553", "336", "663",
            "337", "773", "338", "883", "339", "993", "330", "003", "445", "554",
            "446", "664", "447", "774", "448", "884", "449", "994", "440", "004",
            "556", "665", "557", "775", "558", "885", "559", "995", "550", "005",
            "667", "776", "668", "886", "669", "996", "660", "006", "778", "887",
            "779", "997", "770", "007", "889", "998", "880", "008", "990", "009"
        ];
        $.each(dub, function(key, value) {
            // var ns = chkdoublenumber(value);
            // if (ns.toString().length == 0) {
            var id = numb.length;
            var btn =
                '<div class="col-1 pt-1 pb-1 gx-2 btndouble"><a href="#"class="btn btn2number btn-icon btn-primary gx-2" data-value="' +
                value + '" id="btn-' + id + '">' + value + "</a></div>";

            var d = [id, "1", "add", value];
            $("#btn3double").prop("disabled", true);
            numb.push(d);
            $("#show3numberarea").append(btn);
            $("#btn-" + id).bind("click", function(e) {
                e.preventDefault();
                if (d[id, 1] == "1") {
                    $("#btn-" + id).removeClass("btn-primary");
                    $("#btn-" + id).addClass(
                        "btn-secondary text-muted");
                    $("#btn-" + id).data("value", "");
                    d[id, 1] = "0";
                } else {
                    $("#btn-" + id).removeClass(
                        "btn-secondary text-muted");
                    $("#btn-" + id).addClass("btn-primary");
                    $("#btn-" + id).data("value", value);
                    d[id, 1] = "1";
                }
            });
            // }
        });
        return false;
    });

    $("#btn3double_m").click(function() {
        var dub = ["121", "212", "131", "313", "141", "414", "151", "515", "161", "616", "171", "717",
            "181", "818", "191", "919", "101", "010", "232", "323", "242", "424", "252", "525",
            "262", "626", "272", "727", "282", "828", "292", "929", "202", "020", "343", "434",
            "353", "535", "363", "636", "373", "737", "383", "838", "393", "939", "303", "030",
            "454", "545", "464", "646", "474", "747", "484", "848", "494", "949", "404", "040",
            "565", "656", "575", "757", "585", "858", "595", "959", "505", "050", "676", "767",
            "686", "868", "696", "969", "606", "060", "787", "878", "797", "979", "707", "070",
            "898", "989", "808", "080", "909", "090"
        ];
        $.each(dub, function(key, value) {
            // var ns = chkdoublenumber(value);
            // if (ns.toString().length == 0) {
            var id = numb.length;
            var btn =
                '<div class="col-1 pt-1 pb-1 gx-2 btndouble"><a href="#"class="btn btn2number btn-icon btn-primary gx-2" data-value="' +
                value + '" id="btn-' + id + '">' + value + "</a></div>";

            var d = [id, "1", "add", value];
            $("#btn3double").prop("disabled", true);
            numb.push(d);
            $("#show3numberarea").append(btn);
            $("#btn-" + id).bind("click", function(e) {
                e.preventDefault();
                if (d[id, 1] == "1") {
                    $("#btn-" + id).removeClass("btn-primary");
                    $("#btn-" + id).addClass(
                        "btn-secondary text-muted");
                    $("#btn-" + id).data("value", "");
                    d[id, 1] = "0";
                } else {
                    $("#btn-" + id).removeClass(
                        "btn-secondary text-muted");
                    $("#btn-" + id).addClass("btn-primary");
                    $("#btn-" + id).data("value", value);
                    d[id, 1] = "1";
                }
            });
            // }
        });
        return false;
    });

    $("#btn3double_b").click(function() {
        var dub = [
            "211", "122", "311", "133", "411", "144", "511", "155", "611", "166", "711", "177",
            "811", "188", "911", "199", "011", "100", "322", "233", "422", "244", "522", "255",
            "622", "266", "722", "277", "822", "288", "922", "299", "022", "200", "433", "344",
            "533", "355", "633", "366", "733", "377", "833", "388", "933", "399", "033", "300",
            "544", "455", "644", "466", "744", "477", "844", "488", "944", "499", "044", "400",
            "655", "566", "755", "577", "855", "588", "955", "599", "055", "500", "766", "677",
            "866", "688", "966", "699", "066", "600", "877", "788", "977", "799", "077", "700",
            "988", "899", "088", "800", "099", "900"
        ];

        $.each(dub, function(key, value) {
            // var ns = chkdoublenumber(value);
            // if (ns.toString().length == 0) {
            var id = numb.length;
            var btn =
                '<div class="col-1 pt-1 pb-1 gx-2 btndouble"><a href="#"class="btn btn2number btn-icon btn-primary gx-2" data-value="' +
                value + '" id="btn-' + id + '">' + value + "</a></div>";

            var d = [id, "1", "add", value];
            $("#btn3double").prop("disabled", true);
            numb.push(d);
            $("#show3numberarea").append(btn);
            $("#btn-" + id).bind("click", function(e) {
                e.preventDefault();
                if (d[id, 1] == "1") {
                    $("#btn-" + id).removeClass("btn-primary");
                    $("#btn-" + id).addClass(
                        "btn-secondary text-muted");
                    $("#btn-" + id).data("value", "");
                    d[id, 1] = "0";
                } else {
                    $("#btn-" + id).removeClass(
                        "btn-secondary text-muted");
                    $("#btn-" + id).addClass("btn-primary");
                    $("#btn-" + id).data("value", value);
                    d[id, 1] = "1";
                }
            });
            // }
        });
        return false;
    });


    function f_flip3number() {
        let e = 0;
        for (i = 0; i < numb.length; i++) {
            a = [];
            console.log("e->" + e + " numb[" + i + "]=>" + numb[i][0]);
            x = 0;
            if (numb[i][2] == 'add') {
                do {
                    var s = shuffle(numb[i][3]);
                    var h = false;
                    for (b = 0; b < a.length; b++) {
                        if (a[b] == s) {
                            h = true;
                            break;
                        }
                    }
                    if (h == false) {
                        a.push(s);
                    }
                    x++;
                } while (x <= 50);

                //================================================================
                console.log("a-->" + a);
                for (iz = 0; iz < a.length; iz++) {
                    var t = false
                    for (z = 0; z < numb.length; z++) {
                        if (numb[z][3] == a[iz] && numb[z][2] == 'add') {
                            t = true;
                            break;
                        }
                    }
                    var v = a[iz];
                    console.log("v->" + v + " ,t->" + t);
                    if (t == false) {
                        var id = numb.length;
                        var btn =
                            '<div class="col-1 pt-1 pb-1 gx-2 filp"><a href="#" class="btn btn3number  btn-icon btn-primary gx-2" data-value="' +
                            v + '"   id="btn-' + id + '">' + v + "</a></div>";
                        var d = [id, "1", "flip", v];
                        numb.push(d);
                        console.log("2535.numb=>" + numb);
                        $("#show3numberarea").append(btn);
                        $("#btn-" + id).bind("click", function(e) {
                            e.preventDefault();
                            var n = $(this).attr('id');
                            var n1 = n.split('-');
                            var id = n1[1];
                            var v = $(this).attr("data-value");
                            for (g = 0; g < numb.length; g++) {
                                if (numb[g][3] == v) {
                                    if (numb[g][1] == "1") {
                                        $("#btn-" + id).removeClass("btn-primary");
                                        $("#btn-" + id).addClass("btn-secondary text-muted");
                                        numb[g][1] = "0";
                                    } else {
                                        $("#btn-" + id).removeClass("btn-secondary text-muted");
                                        $("#btn-" + id).addClass("btn-primary");
                                        numb[g][1] = "1";
                                    }
                                }
                            }
                        });
                    }
                }

                //================================================================
            }
            e++;
        }
    }

    $("#flip3number").click(function() {
        f_flip3number();
        return false;
    });

    $("#flip3number").focus(function() {
        $("#price3up").focus();
    });

    $("#price3up").keyup(function(e) {
        if (e.keyCode == 13) {
            $("#price3tos").val('');
            $("#price3tos").focus();
        }
    });

    $("#price3tos").keyup(function(e) {
        if (e.keyCode == 13) {
            f_insert3bill();
            $("#insert3bill").focus();
        }
    });

    var insert3bill_f = true;
    $("#insert3bill").focus(function() {
        if (numb.length > 0) {
            insert3bill_f = false;
            f_insert3bill();
        } else {
            insert3bill_f = true;
        }
    });


    function f_insert3bill() {
        var price3up = $("#price3up").val();
        var price3tos = $("#price3tos").val();
        if (price3up.toString().length == 0) {
            price3up = 0;
        } else {
            price3up = parseInt(price3up);
        }
        if (price3tos.toString().length == 0) {
            price3tos = 0;
        } else {
            price3tos = parseInt(price3tos);
        }

        //===============================
        var max3up = <?php echo $max[0]['3up_max'] ?>;
        var max3tos = <?php echo $max[0]['3tos_max'] ?>;
        var work = true;
        var htmlmsg = "";

        if (isNaN(price3up) || isNaN(price3tos)) {
            htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทงให้ถูกต้อง";
            work = false;
        }

        if (parseInt(price3up) > parseInt(max3up) || parseInt(price3tos) > parseInt(max3tos)) {
            htmlmsg = "จำนวนเงินที่แทงสูงกว่ายอดแทงสูงสุด";
            work = false;
        }

        if (parseInt(price3up) == 0 && parseInt(price3tos) == 0) {
            htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
            work = false;
        }

        if (balnets < 0) {
            work = false;
            htmlmsg = 'วงเงินเครดิทพนันหมด! กรุณาตรวจสอบ';
        }

        // if (price3up.length == 0 || price3tos.length == 0) {
        //     htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
        //     work = false;
        // }

        if (work == false) {
            Swal.fire({
                html: "<br><h2 class=\"fw-bold text-danger\">" + htmlmsg + "</h2>",
                icon: "error",
                buttonsStyling: false,
                confirmButtonText: "Ok",
                customClass: {
                    confirmButton: "btn btn-danger"
                }
            });
            return;
        } else {

            var q = numb.length;
            console.log("q->" + q);
            if (q > 0 && work == true) {

                var t = [];
                for (i = 0; i < numb.length; i++) {
                    console.log("i=" + i + "->" + numb[i][0] + "," + numb[i][1] + "," + numb[i][2] + "," + numb[
                        i][3]);
                    if (numb[i][1] == "1") {
                        t.push(numb[i][3]);
                    }
                }

                var tobet = t.join(" , ");
                var idb = billid.length;
                var htmlarea = '<div class="row pt-2 pb-2 fs-4" id="billnumberarea-' + idb + '">';
                htmlarea += '<div class="col-4 text-center ">';
                htmlarea += "<label class=\"text-primary\">3 ตัว</label><br>";
                htmlarea += "<label class=\"text-danger\">บน X โต้ด</label><br>";
                htmlarea += "<label class=\"text-primary\">";
                if (price3up.toString().length > 0) {
                    htmlarea += price3up;
                } else {
                    htmlarea += '0';
                }
                htmlarea += " x ";
                if (price3tos.toString().length > 0) {
                    htmlarea += price3tos;
                } else {
                    htmlarea += '0'
                }
                var total_price3up = t.length * price3up;
                var total_price3tos = t.length * price3tos;

                htmlarea += "</label>";
                htmlarea += "</div>";
                htmlarea += '<div class="col-7 text-start bg-white border border-gray-400">' +
                    tobet +
                    '</div>';
                htmlarea +=
                    '<div class="col-1 align-self-center"><a herf="#" class="btn btn-icon" id="billnumber-' +
                    idb + '"><i class="bi bi-trash fs-3 text-danger"></i></a></div>';

                htmlarea += '<input type="hidden" name="bettype[]" value="3upnumber">';
                htmlarea += '<input type="hidden" name="price[]" value="' + price3up + 'x' +
                    price3tos +
                    '">';
                htmlarea += '<input type="hidden" name="number[]" value="' + t + '">';

                htmlarea += '</div>';
                $("#showselect").append(htmlarea);
                //=========================================================

                var tt = [t];
                var e = {
                    "idbill": idb,
                    "type": "3number",
                    "price3up": price3up,
                    "price3tos": price3tos,
                    "total_price3up": total_price3up,
                    "total_price3tos": total_price3tos,
                    "number": tt
                };
                billid.push(e);

                $("#show3numberarea").html("");
                numb = [];
                totalnumber = totalnumber + (total_price3up + total_price3tos);
                $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                $("#btn3double").prop("disabled", false);
                $("#billnumber-" + idb).bind("click", function(e) {
                    e.preventDefault();
                    totalnumber = totalnumber - (total_price3up + total_price3tos);
                    $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                    $("#billnumberarea-" + idb).remove();
                });
                $("#price3up").val('');
                $("#price3tos").val('');
                $("#inp3number").focus();

                if (balnets < totalnumber) {
                    Swal.fire({
                        html: "<br><h2 class=\"fw-bold text-danger\">ยอดแทงสูงกว่าเครดิทพนันที่มี</h2>",
                        icon: "error",
                        buttonsStyling: false,
                        confirmButtonText: "Ok",
                        customClass: {
                            confirmButton: "btn btn-danger"
                        }
                    });
                }
            }
        }
    }




    $("#insert3bill").click(function() {
        f_insert3bill();
        return false;
    });

    // $("#bet3number").submit(function() {
    $("#bet3number").submit(function() {
        var form = $(this);
        var f = form.serialize();
        $.ajax({
            url: '<?php echo $url ?>/lotto/lottopreview',
            type: 'post',
            data: f,
            success: function(data) {
                $("#playarea1").hide();
                $("#playarea2").html(data);
                $("#playarea2").show();
                $("#playarea2").append(
                    "<div class=\"text-center\"><button class=\"btn btn-primary\" id=\"lotto3bet\">ยืนยัน</button>&nbsp;<button class=\"btn btn-secondary\" id=\"cancel3bet\">ย้อนกลับ</button></div>"
                );

                $("#cancel3bet").bind('click', function() {
                    // $("#showselect").html("");
                    $("#playarea1").show();
                    // $("#playarea2").html('');
                    $("#playarea2").hide();
                });
                $("#submitnumber").prop("disabled", true);
                $("#lotto3bet").bind('click', function() {
                    $.ajax({
                        url: '<?php echo $url ?>/lotto/lottosavebet',
                        type: 'post',
                        data: f,
                        headers: {
                            'X-CSRF-Token': $(
                                    '[name="_csrfToken"]')
                                .val()
                        },
                        success: function(data) {
                            //console.log(data);
                            if (data == 'success') {
                                location.reload();
                            }
                        }
                    });
                });

            }
        });
        return false;
    });

    //===================================================================================
    // 3 ตัวล่าง
    //===================================================================================
    $("#inp3downnumber").keyup(function(e) {
        var v = $(this).val();
        if ($.isNumeric(v)) {
            if (v.toString().length >= 3) {
                var ns = chkdoublenumber(v);
                // var ns = v;
                if (ns.toString().length == 0) {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 2799"><a href="#" class="btn btn3number btn-icon btn-primary gx-2" data-value="' +
                        v + '"   id="btn-' + v + '">' + v + "</a></div>";
                    var d = [v, "1", "add"];
                    numb.push(d);
                    $("#show3downnumberarea").append(btn);
                    $("#btn-" + v).bind("click", function(e) {
                        e.preventDefault();
                        if (d[v, 1] == "1") {
                            $("#btn-" + v).removeClass("btn-primary");
                            $("#btn-" + v).addClass("btn-secondary text-muted");
                            d[v, 1] = "0";
                        } else {
                            $("#btn-" + v).removeClass("btn-secondary text-muted");
                            $("#btn-" + v).addClass("btn-primary");
                            d[v, 1] = "1";
                        }
                    });
                    $("#inp3downnumber").val('');
                } else {
                    $("#inp3downnumber").val('');
                }
            }
        }

        if (e.keyCode == 32) {
            f_flip3downnumber();
            $("#inp3downnumber").val('');
        }

        if (e.keyCode == 13) {
            $("#inp3downnumber").val('');
            $("#inp3downnumber").focus();
        }

        return false;
    });


    $("#inp3downnumber").on("paste", function(e) {
        paste = true;
        var content = '';
        var vs = [];
        if (isIE()) {
            content = window.clipboardData.getData('text');
        } else {
            content = e.originalEvent.clipboardData.getData('text/plain');
        }

        content = content + " ";
        var v = "";
        var s = 0;
        for (i = 0; i < content.length; i++) {
            if (content[i] == "," || content[i] == " " || content[i] == "\n" || content[
                    i] == "-" ||
                content[i] == "." || content[i] == "+" || content[i] == "/" || content[i] ==
                "=" ||
                content[i] == "_" || content[i] == "*") {
                v = content.substring(s, i);
                v = v.replace("\r", "");
                v = v.replace("\n", "");
                v = v.replace(",", "");
                v = v.replace(" ", "");
                v = v.replace(/\u200B/g, "");
                if ($.isNumeric(v)) {
                    vs.push(v);
                }
                s = i + 1;
            }
        }

        if (vs.length > 0) {
            $.each(vs, function(index, value) {
                if (value.length == 3) {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 2873"><a href="#" class="btn btn3number btn-icon btn-primary gx-2" data-value="' +
                        value + '"   id="btn-' + value + '">' + value +
                        "</a></div>";
                    var d = [value, "1", "add"];
                    numb.push(d);
                    $("#show3downnumberarea").append(btn);
                    $("#btn-" + value).bind("click", function(e) {
                        e.preventDefault();
                        if (d[value, 1] == "1") {
                            $("#btn-" + value).removeClass("btn-primary");
                            $("#btn-" + value).addClass(
                                "btn-secondary text-muted");
                            d[value, 1] = "0";
                        } else {
                            $("#btn-" + value).removeClass(
                                "btn-secondary text-muted");
                            $("#btn-" + value).addClass("btn-primary");
                            d[value, 1] = "1";
                        }
                    });
                } else {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 2895"><a href="#" class="btn btn3number btn-icon btn-danger gx-2" data-value="' +
                        value + '"   id="btn-' + value + '">' + value +
                        "</a></div>";
                    $("#show3downnumberarea").append(btn);
                }
            });
        }
    });


    $("#btn3downnumberclear").click(function() {
        numb = [];
        var idb = billid.length;
        for (a = 0; a < idb; a++) {
            $("#bill3numberarea-" + a).remove();
        }
        billid = [];
        total3number = 0;
        $("#show3downnumberarea").html("");
        $("#inp3downnumber").val('');
        $("#price3down").val(0);
        $("#btn3down").prop("disabled", false);
        return false;
    });

    $("#btn3down").click(function() {
        var dub = ["000", "111", "222", "333", "444", "555", "666", "777", "888", "999"];
        $.each(dub, function(key, value) {
            var ns = chkdoublenumber(value);
            if (ns.length == 0) {
                var btn =
                    '<div class="col-1 pt-1 pb-1 gx-2 btndouble"><a href="#" class="btn btn2number btn-icon btn-primary gx-2" data-value="' +
                    value + '" id="btn-' + value + '">' + value + "</a></div>";
                var d = [value, "1", "double"];
                $("#btn3down").prop("disabled", true);
                numb.push(d);
                $("#show3downnumberarea").append(btn);
                $("#btn-" + value).bind("click", function() {
                    if (d[value, 1] == "1") {
                        $("#btn-" + value).removeClass("btn-primary");
                        $("#btn-" + value).addClass(
                            "btn-secondary text-muted");
                        $("#btn-" + value).data("value", "");
                        d[value, 1] = "0";
                    } else {
                        $("#btn-" + value).removeClass(
                            "btn-secondary text-muted");
                        $("#btn-" + value).addClass("btn-primary");
                        $("#btn-" + value).data("value", value);
                        d[value, 1] = "1";
                    }
                });
            }
        });
        return false;
    });

    function f_flip3downnumber() {
        a = [];
        for (i = 0; i < numb.length; i++) {
            //console.log("numb[" + i + "]=>" + numb[i][0]);
            x = 0;
            if (numb[i][2] == 'add') {
                do {
                    var s = shuffle(numb[i][0]);
                    var h = false;
                    for (b = 0; b < a.length; b++) {
                        if (a[b] == s) {
                            h = true;
                            break;
                        }
                    }
                    if (h == false) {
                        a.push(s);
                    }
                    1
                    x++;
                } while (x <= 50);
            }
        }




        for (i = 0; i < a.length; i++) {
            var t = false
            for (z = 0; z < numb.length; z++) {
                if (numb[z][0] == a[i]) {
                    t = true;
                    break;
                }
            }
            var v = a[i];
            if (t == false) {
                var btn =
                    '<div class="col-1 pt-1 pb-1 gx-2 2990"><a href="#" class="btn btn3number  btn-icon btn-primary gx-2" data-value="' +
                    v + '"   id="btn-' + v + '">' + v + "</a></div>";
                var d = [v, "1", "add"];
                numb.push(d);
                $("#show3downnumberarea").append(btn);
                $("#btn-" + v).bind("click", function(e) {
                    e.preventDefault();
                    var v = $(this).attr("data-value");
                    for (g = 0; g < numb.length; g++) {
                        if (numb[g][0] == v) {
                            if (numb[g][1] == "1") {
                                $("#btn-" + v).removeClass("btn-primary");
                                $("#btn-" + v).addClass("btn-secondary text-muted");
                                numb[g][1] = "0";
                            } else {
                                $("#btn-" + v).removeClass("btn-secondary text-muted");
                                $("#btn-" + v).addClass("btn-primary");
                                numb[g][1] = "1";
                            }
                        }
                    }
                });
            }
        }
        $("#price3down").val('');
        $("#price3down").focus();
    }

    $("#flip3downnumber").click(function() {
        f_flip3downnumber();
        return false;
    });

    var flip3downnumber_f = true;
    $("#flip3downnumber").focus(function() {
        $("#price3down").val('');
        $("#price3down").focus();
    });

    $("#price3down").keyup(function(e) {
        if (e.keyCode == 13) {
            f_insert3downbill();
        }
    });


    $("#insert3downbill").click(function() {
        f_insert3downbill();
    });


    $("#insert3downbill").focus(function() {
        f_insert3downbill();
    });


    function f_insert3downbill() {
        var price3up = $("#price3down").val();
        if (price3up.toString().length == 0) {
            price3up = 0;
        } else {
            price3up = parseInt(price3up);
        }
        var totalnumber = 0;
        var q = numb.length;
        if (q > 0) {
            if (price3up.toString().length > 0 && $.isNumeric(price3up)) {
                if (parseInt(price3up) <= 0) {
                    Swal.fire({
                        html: "<br><h2 class=\"fw-bold text-danger\">กรุณาป้อนจำนวนเงินที่จะแทง-3d01</h2>",
                        icon: "error",
                        buttonsStyling: false,
                        confirmButtonText: "Ok",
                        customClass: {
                            confirmButton: "btn btn-danger"
                        }
                    });
                    $("#price3down").val('');

                } else {
                    var t = [];
                    for (i = 0; i < numb.length; i++) {
                        if (numb[i][1] == "1") {
                            t.push(numb[i][0]);
                        }
                    }

                    var tobet = t.join(" , ");
                    var idb = billid.length;
                    var htmlarea = '<div class="row pt-2 pb-2  fs-4" id="billnumberarea-' + idb +
                        '">';
                    htmlarea += '<div class="col-4 text-center ">';
                    htmlarea += "<label class=\"text-primary\">3 ตัว</label><br>";
                    htmlarea += "<label class=\"text-danger\">ล่าง</label><br>";
                    htmlarea += "<label class=\"text-primary\">";
                    if (price3up.toString().length > 0) {
                        htmlarea += price3up;
                    } else {
                        htmlarea += '0';
                    }

                    var total_price3down = t.length * price3up;

                    htmlarea += "</label>";
                    htmlarea += "</div>";
                    htmlarea += '<div class="col-7 text-start bg-white border border-gray-400">' +
                        tobet + '</div>';
                    htmlarea +=
                        '<div class="col-1 align-self-center"><a herf="#"  class="btn btn-icon" id="billnumber-' +
                        idb + '"><i class="bi bi-trash fs-3  text-danger"></i></a></div>';

                    htmlarea += '<input type="hidden" name="bettype[]" value="3downnumber">';
                    htmlarea += '<input type="hidden" name="price[]" value="' + price3up + '">';
                    htmlarea += '<input type="hidden" name="number[]" value="' + t + '">';

                    htmlarea += '</div>';
                    $("#showselect").append(htmlarea);
                    //=========================================================

                    var tt = [t];
                    var e = {
                        "idbill": idb,
                        "type": "3down",
                        "price3down": price3down,
                        "total_price3down": total_price3down,
                        "number": tt
                    };
                    billid.push(e);

                    $("#show3downnumberarea").html("");
                    numb = [];
                    totalnumber = totalnumber + (total_price3down);
                    $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));

                    $("#btn3down").prop("disabled", false);
                    $("#billnumber-" + idb).bind("click", function(e) {
                        e.preventDefault();
                        totalnumber = totalnumber - (total_price3down);
                        $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                        $("#billnumberarea-" + idb).remove();
                    });
                    $("#price3down").val('0');

                }
                return false;
            } else {
                Swal.fire({
                    html: "<br><h2 class=\"fw-bold text-danger\">กรุณาป้อนจำนวนเงินที่จะแทง-3d02</h2>",
                    icon: "error",
                    buttonsStyling: false,
                    confirmButtonText: "Ok",
                    customClass: {
                        confirmButton: "btn btn-danger"
                    }
                });
                $("#price3down").val('');
                return;
            }
        }
    }

    //=================================================================================
    $("#inp3flipnumber").keyup(function(e) {
        var v = $(this).val();

        if ($.isNumeric(v)) {
            if (v.length == 3) {
                var ae = [];
                var a = [];
                ae.push(v[0] + v[1] + v[2]);
                ae.push(v[0] + v[2] + v[1]);
                ae.push(v[1] + v[0] + v[2]);
                ae.push(v[1] + v[2] + v[0]);
                ae.push(v[2] + v[0] + v[1]);
                ae.push(v[2] + v[1] + v[0]);

                for (ie = 0; ie < ae.length; ie++) {
                    if (a.length == 0) {
                        a.push(ae[ie]);
                    } else {
                        var ah = false;
                        for (ai = 0; ai < a.length; ai++) {
                            if (a[ai] == ae[ie]) {
                                ah = true;
                                break;
                            }
                        }
                        if (ah == false) {
                            a.push(ae[ie]);
                        }
                    }
                }

                //show3numberfilparea
                for (i = 0; i < a.length; i++) {
                    var t = false

                    var v = a[i];
                    if (t == false) {
                        var id = numb.length;
                        var btn =
                            '<div class="col-1 pt-1 pb-1 gx-2 3190"><a href="#" class="btn btn3number  btn-icon btn-primary gx-2" data-value="' +
                            v + '"   id="btn-' + id + '">' + v + "</a></div>";
                        var d = [id, "1", "add", v];
                        numb.push(d);
                        $("#show3numberfilparea").append(btn);
                        $("#btn-" + id).bind("click", function(e) {
                            e.preventDefault();
                            var n = $(this).attr('id');
                            var n1 = n.split('-');
                            var id = n1[1];
                            var v = $(this).attr("data-value");
                            for (g = 0; g < numb.length; g++) {
                                if (numb[g][3] == v) {
                                    if (numb[g][1] == "1") {
                                        $("#btn-" + id).removeClass("btn-primary");
                                        $("#btn-" + id).addClass(
                                            "btn-secondary text-muted");
                                        numb[g][1] = "0";
                                    } else {
                                        $("#btn-" + id).removeClass(
                                            "btn-secondary text-muted");
                                        $("#btn-" + id).addClass("btn-primary");
                                        numb[g][1] = "1";
                                    }
                                }
                            }
                        });
                    }
                }
                $(this).val('');
                return false;
            }
        }

        if (e.keyCode == 13) {
            $("#price3upflip").val('');
            $("#price3upflip").focus();
        }
    });

    $("#inp3flipnumber").on("paste", function(e) {
        paste = true;
        var content = '';
        var vs = [];
        var ae = [];
        if (isIE()) {
            content = window.clipboardData.getData('text');
        } else {
            content = e.originalEvent.clipboardData.getData('text/plain');
        }



        let Array = [];
        let Type = 0;

        Array[0] = content.split(/\r?\n/);
        Array[1] = content.split(" ");
        Array[2] = content.split(",");

        if (Array[0][0].length < 4) {
            Type = 1
        } else if (Array[1][0].length < 4) {
            Type = 2
        } else if (Array[2][0].length < 4) {
            Type = 3
        }

        if (Type < 1) {
            alert('กรุณาตรวจสอบในการเรียงเลข');
            return;
        }

        var posInt = /^\d+$/;
        let NotInt = false;

        $.each(Array[Type - 1], function(index, value) {
            if (!posInt.test(value)) {
                NotInt = true;
            }
        });


        $.each(Array[Type - 1], function(index, value) {
            ae.push(value[0] + value[1] + value[2]);
            ae.push(value[0] + value[2] + value[1]);
            ae.push(value[1] + value[0] + value[2]);
            ae.push(value[1] + value[2] + value[0]);
            ae.push(value[2] + value[0] + value[1]);
            ae.push(value[2] + value[1] + value[0]);
        });

        for (ie = 0; ie < ae.length; ie++) {
            if (a.length == 0) {
                a.push(ae[ie]);
            } else {
                var ah = false;
                for (ai = 0; ai < a.length; ai++) {
                    if (a[ai] == ae[ie]) {
                        ah = true;
                        break;
                    }
                }
                if (ah == false) {
                    a.push(ae[ie]);
                }
            }
        }
        // console.log("vs.len---->" + vs.length);
        // console.log("vs-->" + vs);


        if (vs.length > 0) {
            $.each(vs, function(index, value) {
                if (value.length == 3) {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 3303"><a href="#" class="btn btn3number btn-icon btn-primary gx-2" data-value="' +
                        value + '"   id="btn-' + value + '">' + value +
                        "</a></div>";
                    var d = [value, "1", "add"];
                    numb.push(d);
                    $("#show3numberfilparea").append(btn);
                    $("#btn-" + value).bind("click", function(e) {
                        e.preventDefault();
                        if (d[value, 1] == "1") {
                            $("#btn-" + value).removeClass("btn-primary");
                            $("#btn-" + value).addClass(
                                "btn-secondary text-muted");
                            d[value, 1] = "0";
                        } else {
                            $("#btn-" + value).removeClass(
                                "btn-secondary text-muted");
                            $("#btn-" + value).addClass("btn-primary");
                            d[value, 1] = "1";
                        }
                    });
                } else {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 3325"><a href="#" class="btn btn3number btn-icon btn-danger gx-2" data-value="' +
                        value + '"   id="btn-' + value + '">' + value +
                        "</a></div>";
                    $("#show3numberfilparea").append(btn);
                }
            });
        }

    });



    $("#price3upflip").keyup(function(e) {
        if (e.keyCode == 13) {
            f_insert3upfilpbill();
            $("#price3upflip").val();
        }
    });

    var insert3upfilpbill_f = true;
    $("#insert3upfilpbill").focus(function() {
        console.log("insert3upfilpbill.focus(insert3upfilpbill_f)-> " + insert3upfilpbill_f)
        if (insert3upfilpbill_f && numb.length > 0) {
            insert3upfilpbill_f = false;
            f_insert3upfilpbill();
        } else {
            insert3upfilpbill_f = true;
        }
    });

    $("#insert3upfilpbill").click(function() {
        f_insert3upfilpbill();
        return false;
    });

    function f_insert3upfilpbill() {

        insert3upfilpbill_f = true;

        var price3up = $("#price3upflip").val();
        if (price3up.length == 0) {
            price3up = 0;
        } else {
            price3up = parseInt(price3up);
        }
        var q = numb.length;

        //===============================
        var max3up = <?php echo $max[0]['3up_max'] ?>;
        var work = true;
        var htmlmsg = "";

        if (isNaN(price3up)) {
            htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
            work = false;
        }

        if (parseInt(price3up) > parseInt(max3up)) {
            htmlmsg = "จำนวนเงินที่แทงสูงกว่ายอดแทงสูงสุด";
            work = false;
        }

        if (parseInt(price3up) == 0) {
            htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
            work = false;
        }


        if (balnets < 0) {
            work = false;
            htmlmsg = 'วงเงินเครดิทพนันหมด! กรุณาตรวจสอบ';
        }
        // if (price3up.length == 0) {
        //     htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
        //     work = false;
        // }

        if (work == false) {
            Swal.fire({
                html: "<br><h2 class=\"fw-bold text-danger\">" + htmlmsg + "</h2>",
                icon: "error",
                buttonsStyling: false,
                confirmButtonText: "Ok",
                customClass: {
                    confirmButton: "btn btn-danger"
                }
            });
            return;
        } else {
            //===============================


            if (q > 0 && work == true) {

                var t = [];
                for (i = 0; i < numb.length; i++) {
                    if (numb[i][1] == "1") {
                        t.push(numb[i][3]);
                    }
                }

                var tobet = t.join(" , ");
                var idb = billid.length;
                var total_price3up = t.length * price3up;

                var htmlarea = '<div class="row pt-2 pb-2 fs-4" id="billnumberarea-' + idb + '">';
                htmlarea += '<div class="col-4 text-center ">';
                htmlarea += "<label class=\"text-primary\">3 ตัว</label><br>";
                htmlarea += "<label class=\"text-danger\">บน X โต้ด</label><br>";
                htmlarea += "<label class=\"text-primary\">";
                htmlarea += price3up + " x 0";
                htmlarea += "</label>";
                htmlarea += "</div>";
                htmlarea += '<div class="col-7 text-start bg-white border border-gray-400">' +
                    tobet +
                    '</div>';
                htmlarea +=
                    '<div class="col-1 align-self-center"><a herf="#"  class="btn btn-icon" id="billnumber-' +
                    idb + '"><i class="bi bi-trash fs-3 text-danger"></i></a></div>';
                htmlarea += '<input type="hidden" name="bettype[]" value="3upnumber">';
                htmlarea += '<input type="hidden" name="price[]" value="' + price3up + 'x0">';
                htmlarea += '<input type="hidden" name="number[]" value="' + t + '">';
                htmlarea += '</div>';
                $("#showselect").append(htmlarea);
                //=========================================================

                var tt = [t];
                var e = {
                    "idbill": idb,
                    "type": "3number",
                    "price3up": price3up,
                    "total_price3up": total_price3up,
                    "number": tt
                };
                billid.push(e);

                $("#show3numberfilparea").html("");
                numb = [];
                totalnumber = totalnumber + total_price3up;
                $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                $("#billnumber-" + idb).bind("click", function(e) {
                    e.preventDefault();
                    totalnumber = totalnumber - total_price3up;
                    $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                    $("#billnumberarea-" + idb).remove();
                });
                $("#price3upflip").val('');
                $("#inp3flipnumber").val('');
            }

        }
    }






    //=================================================================================
    var inp6n = 0;
    var inp6_paste = false;
    $("#inp16number").keyup(function(e) {
        if (inp6_paste == false) {
            //console.log("3225.inp16number.keyup");
            var nrun = [];
            var v = $(this).val();
            var fontrun = $("#fontrun").is(':checked');
            var backrun = $("#backrun").is(':checked');
            var door19 = $("#door19").is(':checked');
            if ($.isNumeric(v)) {
                var a = [];
                if (door19 == true) {
                    for (let i = 0; i < 100; i++) {
                        let s = "00" + i;
                        let l = s.length;
                        let s1 = s.substring(l - 2);
                        let ss = s1.indexOf(v);
                        if (ss >= 0) {
                            //var ns = chkdoublenumber(s1);
                            //if (ns.length == 0) {
                            nrun.push(s1);
                            //}
                        }
                    }
                } else if (fontrun == true) {
                    for (let i = 0; i < 10; i++) {
                        let s = v + i;
                        let l = s.length;
                        let s1 = s.substring(l - 2);
                        let ss = s1.indexOf(v);
                        if (ss >= 0) {
                            //var ns = chkdoublenumber(s1);
                            //if (ns.length == 0) {
                            nrun.push(s1);
                            //}
                        }
                    }
                } else if (backrun == true) {
                    for (let i = 0; i < 10; i++) {
                        let s = i + v;
                        let l = s.length;
                        let s1 = s.substring(l - 2);
                        let ss = s1.indexOf(v);
                        if (ss >= 0) {
                            nrun.push(s1);
                        }
                    }
                }

                for (e = 0; e < nrun.length; e++) {
                    var id = numb.length;
                    var s1 = nrun[e];
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 3538"><a href="#" class="btn btn3number  btn-icon btn-primary gx-2" data-value="' +
                        inp6n + '"   id="btn-' + id + '">' + s1 + "</a></div>";
                    var d = [id, "1", "add", s1];
                    numb.push(d);
                    a.push(s1);

                    $("#show16numberarea").append(btn);

                    $("#btn-" + id).bind("click", function(events) {
                        events.preventDefault();

                        var v = $(this).attr("id");
                        var n1 = v.split("-");
                        var id = n1[1];

                        if (numb[id][1] == "1") {
                            $("#btn-" + id).removeClass("btn-primary");
                            $("#btn-" + id).addClass("btn-secondary text-muted");
                            numb[id][1] = "0";
                        } else {
                            $("#btn-" + id).removeClass("btn-secondary text-muted");
                            $("#btn-" + id).addClass("btn-primary");
                            numb[id][1] = "1";
                        }

                    });

                    inp6n++;
                }
                $("#inp16number").val('');
            }

            if (e.keyCode == 13) {
                $("#price2up16").val('');
                $("#price2up16").focus();
            }
        }
    });


    $("#inp16number").on("paste", function(e) {
        inp6_paste = true;
        paste = true;
        var content = '';
        var nrun = [];
        var a = [];
        if (isIE()) {
            content = window.clipboardData.getData('text');
        } else {
            content = e.originalEvent.clipboardData.getData('text/plain');
        }

        // content = content + " ";
        // console.log("content--->" + content);
        var vv = content.split('');
        // console.log("vv-->" + vv);

        var fontrun = $("#fontrun").is(':checked');
        var backrun = $("#backrun").is(':checked');
        var door19 = $("#door19").is(':checked');

        $.each(vv, function(index, v) {

            if ($.isNumeric(v)) {

                if (door19 == true) {
                    for (let i = 0; i < 100; i++) {
                        let s = "00" + i;
                        let l = s.length;
                        let s1 = s.substring(l - 2);
                        let ss = s1.indexOf(v);
                        if (ss >= 0) {
                            //var ns = chkdoublenumber(s1);
                            //if (ns.length == 0) {
                            nrun.push(s1);
                            //}
                        }
                    }
                } else if (fontrun == true) {
                    for (let i = 0; i < 10; i++) {
                        let s = v + i;
                        let l = s.length;
                        let s1 = s.substring(l - 2);
                        let ss = s1.indexOf(v);
                        if (ss >= 0) {
                            //var ns = chkdoublenumber(s1);
                            //if (ns.length == 0) {
                            nrun.push(s1);
                            //}
                        }
                    }
                } else if (backrun == true) {
                    for (let i = 0; i < 10; i++) {
                        let s = i + v;
                        let l = s.length;
                        let s1 = s.substring(l - 2);
                        let ss = s1.indexOf(v);
                        if (ss >= 0) {
                            nrun.push(s1);
                        }
                    }
                }

                //console.log("nrun--->" + nrun);

                for (e = 0; e < nrun.length; e++) {
                    var s1 = nrun[e];
                    //console.log("s1-->" + s1);
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 3546"><a href="#" class="btn btn3number  btn-icon btn-primary gx-2" data-value="' +
                        inp6n + '"   id="btn-' + inp6n + '">' + s1 + "</a></div>";
                    var d = [s1, "1", "add"];
                    numb.push(d);
                    // a.push(s1);

                    $("#show16numberarea").append(btn);
                    //console.log("appen.btn---->" + s1)

                    $("#btn-" + inp6n).bind("click", function(events) {
                        events.preventDefault();
                        var v = $(this).attr("id");
                        var n1 = v.split("-");
                        var id = n1[1];

                        if (numb[id][1] == "1") {
                            $("#btn-" + id).removeClass("btn-primary");
                            $("#btn-" + id).addClass(
                                "btn-secondary text-muted");
                            numb[id][1] = "0";
                        } else {
                            $("#btn-" + id).removeClass(
                                "btn-secondary text-muted");
                            $("#btn-" + id).addClass("btn-primary");
                            numb[id][1] = "1";
                        }

                    });

                    inp6n++;
                }
                nrun = [];
            }
        });
        $("#inp16number").val('');

    });

    $("#price2up16").keyup(function(e) {
        if (e.keyCode == 13) {
            $("#price2down16").val('');
            $("#price2down16").focus();
        }
    });

    $("#price2down16").keyup(function(e) {
        if (e.keyCode == 13) {
            f_insert2bill16();
        }
    });



    function f_insert2bill16() {
        inp6_paste = false; //เคลียร์การ copy
        var price2up = $("#price2up16").val();
        var price2down = $("#price2down16").val();

        if (price2up.toString().length == 0) {
            price2up = 0;
        } else {
            price2up = parseInt(price2up);
        }
        if (price2down.toString().length == 0) {
            price2down = 0;
        } else {
            price2down = parseInt(price2down);
        }

        // console.log("price2up==>" + price2up);
        // console.log("price2down==>" + price2down);

        //===============================
        var max2up = <?php echo $max[0]['2up_max'] ?>;
        var max2down = <?php echo $max[0]['2down_max'] ?>;
        var work = true;
        var htmlmsg = "";


        if (isNaN(price2up) || isNaN(price2down)) {
            htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
            work = false;
        }

        if (parseInt(price2up) > parseInt(max2up) || parseInt(price2down) > parseInt(max2down)) {
            htmlmsg = "จำนวนเงินที่แทงสูงกว่ายอดแทงสูงสุด";
            work = false;
        }

        if (parseInt(price2up) == 0 && parseInt(price2down) == 0) {
            htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
            work = false;
        }

        if (balnets < 0) {
            work = false;
            htmlmsg = 'วงเงินเครดิทพนันหมด! กรุณาตรวจสอบ';
        }
        // if (price2up.length == 0 || price2down.length == 0) {
        //     htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
        //     work = false;
        // }

        if (work == false) {
            Swal.fire({
                html: "<br><h2 class=\"fw-bold text-danger\">" + htmlmsg + "</h2>",
                icon: "error",
                buttonsStyling: false,
                confirmButtonText: "Ok",
                customClass: {
                    confirmButton: "btn btn-danger"
                }
            });
            return false;
        } else {
            //===============================

            var q = numb.length;
            if (q > 0 && work == true) {

                // console.log("3083.price2up==>" + price2up);
                // console.log("3084.price2down==>" + price2down);

                var t = [];
                for (i = 0; i < numb.length; i++) {
                    if (numb[i][1] == "1") {
                        t.push(numb[i][3]);
                    }
                }

                var tobet = t.join(" , ");
                var idb = billid.length;
                var htmlarea = '<div class="row pt-2 pb-2 fs-4" id="billnumberarea-' + idb + '">';
                htmlarea += '<div class="col-4 text-center ">';
                htmlarea += "<label class=\"text-primary\">2 ตัว</label><br>";
                htmlarea += "<label class=\"text-danger\">บน X ล่าง</label><br>";
                htmlarea += "<label class=\"text-primary\">";
                if (price2up.toString().length > 0) {
                    htmlarea += price2up;
                } else {
                    htmlarea += '0';
                }
                htmlarea += " x ";
                if (price2down.toString().length > 0) {
                    htmlarea += price2down;
                } else {
                    htmlarea += '0'
                }
                var total_price2up = t.length * price2up;
                var total_price2down = t.length * price2down;

                htmlarea += "</label>";
                htmlarea += "</div>";
                htmlarea += '<div class="col-7 text-start bg-white border border-gray-400">' +
                    tobet +
                    '</div>';
                htmlarea +=
                    '<div class="col-1 align-self-center"><a herf="#"  class="btn btn-icon" id="billnumber-' +
                    idb + '"><i class="bi bi-trash fs-3 text-danger"></i></a></div>';

                htmlarea += '<input type="hidden" name="bettype[]" value="2number">';
                htmlarea += '<input type="hidden" name="price[]" value="' + price2up + 'x' +
                    price2down +
                    '">';
                htmlarea += '<input type="hidden" name="number[]" value="' + t + '">';

                htmlarea += '</div>';
                $("#showselect").append(htmlarea);
                //=========================================================

                var tt = [t];
                var e = {
                    "idbill": idb,
                    "type": "2number",
                    "price2up": price2up,
                    "price2down": price2down,
                    "total_proice2up": total_price2up,
                    "total_price2down": total_price2down,
                    "number": tt
                };
                billid.push(e);

                $("#show16numberarea").html("");
                numb = [];
                totalnumber = totalnumber + (total_price2up + total_price2down);
                $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                $("#billnumber-" + idb).bind("click", function(e) {
                    e.preventDefault();
                    totalnumber = totalnumber - (total_price2up + total_price2down);
                    $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                    $("#billnumberarea-" + idb).remove();
                });
                $("#price2up16").val('');
                $("#price2down16").val('');
                $("#inp16number").val('');
                $("#inp16number").focus();

            }
        }
    }

    var insert2bill16_f = true;
    $("#insert2bill16").focus(function() {
        // if (insert2bill16_f) {
        //     insert2bill16_f = false;
        //     f_insert2bill16();
        // } else {
        //     insert2bill16_f = true;
        // }
        f_insert2bill16();
    });


    $("#insert2bill16").click(function() {
        f_insert2bill16();
        return false;
    });

    //================================================================================


    $("#inprunnumber").keyup(function(e) {
        var v = $(this).val();
        //console.log("v=>" + v);
        if ($.isNumeric(v)) {
            if (v.length == 1) {
                var ns = chkdoublenumber(v);
                // var ns = v;
                if (ns.length == 0) {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 3877"><a href="#" class="btn btn2number btn-icon btn-success gx-2" data-value="' +
                        v + '"   id="btn-' + v + '">' + v + "</a></div>";
                    var d = [v, "1", "add"];
                    numb.push(d);
                    $("#shownumberrun").append(btn);
                    $("#btn-" + v).bind("click", function(e) {
                        e.preventDefault();
                        if (d[v, 1] == "1") {
                            $("#btn-" + v).removeClass("btn-success");
                            $("#btn-" + v).addClass("btn-secondary text-muted");
                            d[v, 1] = "0";
                        } else {
                            $("#btn-" + v).removeClass("btn-secondary text-muted");
                            $("#btn-" + v).addClass("btn-success");
                            d[v, 1] = "1";
                        }
                    });
                    $("#inprunnumber").val('');
                } else {
                    $("#inprunnumber").val('');
                }
            }
            return false;
        }

        if (e.keyCode == 13) {
            $("#pricerunup").val('');
            $("#pricerunup").focus();
        }

    });

    $("#pricerunup").keyup(function(e) {
        if (e.keyCode == 13) {
            $("#pricerundown").val('');
            $("#pricerundown").focus();
        }
        return false;
    });

    $("#pricerundown").keyup(function(e) {
        if (e.keyCode == 13) {
            f_insertrunbill();
        }
    });

    function f_insertrunbill() {
        var pricerunup = $("#pricerunup").val();
        var pricerundown = $("#pricerundown").val();
        if (pricerunup.length == 0) {
            pricerunup = 0;
        } else {
            pricerunup = parseInt(pricerunup);
        }
        if (pricerundown.length == 0) {
            pricerundown = 0;
        } else {
            pricerundown = parseInt(pricerundown);
        }
        // console.log("3064.pericerunup-->" + pricerunup + " , pricerundown->" + pricerundown)
        var q = numb.length;


        //===============================
        var maxrun1up = <?php echo $max[0]['run1up_max'] ?>;
        var maxrun1down = <?php echo $max[0]['run1down_max'] ?>;
        var work = true;
        var htmlmsg = "";

        if (q == 0) {
            htmlmsg = "กรุณาระบุเลขวิ่งที่จะแทง";
            work = false;
        }

        if (parseInt(pricerunup) > parseInt(maxrun1up) || parseInt(pricerundown) > parseInt(
                maxrun1down)) {
            htmlmsg = "จำนวนเงินที่แทงสูงกว่ายอดแทงสูงสุด";
            work = false;
        }

        if (parseInt(pricerunup) == 0 && parseInt(pricerundown) == 0) {
            htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
            work = false;
        }

        if (balnets < 0) {
            work = false;
            htmlmsg = 'วงเงินเครดิทพนันหมด! กรุณาตรวจสอบ';
        }

        // if (pricerunup.length == 0 || pricerundown.length == 0) {
        //     htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
        //     work = false;
        // }

        if (work == false) {
            Swal.fire({
                html: "<br><h2 class=\"fw-bold text-danger\">" + htmlmsg + "</h2>",
                icon: "error",
                buttonsStyling: false,
                confirmButtonText: "Ok",
                customClass: {
                    confirmButton: "btn btn-danger"
                }
            });
            return;
        }
        //===============================
        // console.log("q-->" + q + " , work-->" + work);
        var q = numb.length;
        if (q > 0 && work == true) {

            var t = [];
            for (i = 0; i < numb.length; i++) {
                if (numb[i][1] == "1") {
                    t.push(numb[i][0]);
                }
            }

            var tobet = t.join(" , ");
            var idb = billid.length;
            var htmlarea = '<div class="row pt-2 pb-2 fs-4" id="billnumberarea-' + idb + '">';
            htmlarea += '<div class="col-4 text-center ">';
            htmlarea += "<label class=\"text-primary\">1 วิ่ง</label><br>";
            htmlarea += "<label class=\"text-danger\">บน X ล่าง</label><br>";
            htmlarea += "<label class=\"text-primary\">";
            if (pricerunup.toString().length > 0) {
                htmlarea += pricerunup;
            } else {
                htmlarea += '0';
            }
            htmlarea += " x ";
            if (pricerundown.toString().length > 0) {
                htmlarea += pricerundown;
            } else {
                htmlarea += '0'
            }
            var total_pricerunup = t.length * pricerunup;
            var total_pricerundown = t.length * pricerundown;

            htmlarea += "</label>";
            htmlarea += "</div>";
            htmlarea += '<div class="col-7 text-start bg-white border border-gray-400">' +
                tobet +
                '</div>';
            htmlarea +=
                '<div class="col-1 align-self-center"><a herf="#"  class="btn btn-icon" id="billnumber-' +
                idb + '"><i class="bi bi-trash fs-3 text-danger"></i></a></div>';

            htmlarea += '<input type="hidden" name="bettype[]" value="run">';
            htmlarea += '<input type="hidden" name="price[]" value="' + pricerunup + 'x' +
                pricerundown + '">';
            htmlarea += '<input type="hidden" name="number[]" value="' + t + '">';

            htmlarea += '</div>';
            $("#showselect").append(htmlarea);
            //=========================================================

            var tt = [t];
            var e = {
                "idbill": idb,
                "type": "run",
                "pricerunup": pricerunup,
                "pricerundown": pricerundown,
                "total_proicerunup": total_pricerunup,
                "total_pricerundown": total_pricerundown,
                "number": tt
            };
            billid.push(e);

            $("#shownumberrun").html("");
            numb = [];
            totalnumber = totalnumber + (total_pricerunup + total_pricerundown);
            $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
            $("#btndouble").prop("disabled", false);
            $("#billnumber-" + idb).bind("click", function(e) {
                e.preventDefault();
                totalnumber = totalnumber - (total_pricerunup + total_pricerundown);
                $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                $("#billnumberarea-" + idb).remove();
            });


            $("#pricerunup").val('0');
            $("#pricerundown").val('0');

        }
    }

    var insertrunbill_f = true;
    $("#insertrunbill").focus(function() {
        if (insertrunbill_f) {
            insertrunbill_f = false;
            f_insertrunbill();
        } else {
            insertrunbill_f = true;
        }
    });

    $("#insertrunbill").click(function() {
        f_insertrunbill();
        return false;
    });

    var inp23_count = 0;
    $("#inp2up3up").keyup(function(e) {
        if (e.keyCode == 13) {
            $("#inp_price_23up").val('');
            $("#inp_price_23up").focus();
        } else {
            event.preventDefault();
            var v = $(this).val();
            if ($.isNumeric(v)) {
                //var l = $(".inp23").length;
                var html = '<tr>';
                html += '<td style="width: 25%;">';
                html += '<input type="hidden" name="bettype" value="23updown">';
                html += '<input type="number"  name="number23[]" id="inp23-' + inp23_count +
                    '" class="form-control inp23" value="' + v + '"></td>';
                html +=
                    '<td style="width: 25%;"><input type="number" name="price_23up[]" class="form-control price_23up"  id="price_23up-' +
                    inp23_count + '" value=""></td>';
                html +=
                    '<td style="width: 25%;"><input type="number" name="price_23down[]" class="form-control price_23down"  id="price_23down-' +
                    inp23_count + '" value=""></td>';
                html +=
                    '<td style="width: 25%;"><input type="number" name="price_23tos[]" class="form-control price_23tos"  id="price_23tos-' +
                    inp23_count + '" value=""></td>';
                html += '/tr>';
                $("#table2up3up").append(html);

                var inp23_current = inp23_count;
                $("#inp23-" + inp23_count).bind('keyup', function(e) {
                    if (e.keyCode == 13) {
                        //console.log("2986.price_23up-" + inp23_current + ".enter");
                        var t = $(this).val();
                        //console.log("t->" + t + ",t.len=>" + t.length);
                        if (t.length >= 2) {
                            totalcount23();
                            $("#price_23up-" + inp23_current).val('');
                            $("#price_23up-" + inp23_current).focus();
                        }
                    } else {
                        e.preventDefault();
                        var v = $(this).val();
                        if (v.length > 3) {
                            v = v.substring(0, 3);
                            $(this).val(v);
                        }
                    }

                });

                $("#price_23up-" + inp23_count).bind('keyup', function(e) {
                    if (e.keyCode == 13) {
                        $("#price_23down-" + inp23_current).val('');
                        $("#price_23down-" + inp23_current).focus();
                    }
                    totalcount23();
                });

                $("#price_23down-" + inp23_count).bind('keyup', function(e) {
                    if (e.keyCode == 13) {
                        $("#price_23tos-" + inp23_current).val('');
                        $("#price_23tos-" + inp23_current).focus();
                    }
                    totalcount23();
                });

                $("#price_23tos-" + inp23_count).bind('keyup', function(e) {
                    if (e.keyCode == 13) {
                        var inps = $('input[name="price_23up[]"]').length;
                        if (inps == (inp23_current + 1)) {
                            $("#inp2up3up").focus();
                        } else {
                            $("#price_23up-" + (inp23_current + 1)).val('');
                            $("#price_23up-" + (inp23_current + 1)).focus();
                        }
                    }
                    totalcount23();
                });

                $("#submit23").prop("disabled", false);
                $("#inp2up3up").val("");
                var num = $("#inp23-" + inp23_count).val();
                $("#inp23-" + inp23_count).focus().val('').val(num);
                inp23_count++;
            }
        }
    });


    $("#cleartable2up3up").click(function() {
        var l = $(".inp23").length;
        for (i = 0; i < l; i++) {
            $("#inp23-" + i).remove();
            $("#price_23up-" + i).remove();
            $("#price_23down-" + i).remove();
            $("#price_23tos-" + i).remove();
        }
        inp23_count = 0;
        totalcount23();
        $("#table2up3up").html('');
    });


    $("#filp2up3up").click(function(event) {
        event.preventDefault();
        var l = $(".inp23").length;
        var nn = [];
        var a = [];
        for (i = 0; i < l; i++) {
            var v = $("#inp23-" + i).val();
            nn.push(v);
            a.push(v);
        }
        for (i = 0; i < nn.length; i++) {
            var x = 0;
            do {
                var s = shuffle(nn[i]);
                var h = false;
                for (b = 0; b < a.length; b++) {
                    if (a[b] == s) {
                        h = true;
                        break;
                    }
                }
                if (h == false) {
                    a.push(s);
                }
                x++;
            } while (x <= 50);
        }

        // console.log("a-->" + a);
        // for (i = (l + 1); i < a.length; i++) {
        //     console.log(i + "-" + a[i]);
        // }

        for (i = l; i < a.length; i++) {

            var html =
                '<tr><td style="width: 25%;"><input type="number"  name="number23[]" id="inp23-' +
                inp23_count + '" class="form-control inp23" value="' + a[i] + '"></td>';
            html +=
                '<td style="width: 25%;"><input type="number" name="price_23up[]" class="form-control price_23up" id="price_23up-' +
                inp23_count + '" value="0"></td>';
            html +=
                '<td style="width: 25%;"><input type="number" name="price_23down[]" class="form-control price_23down"  id="price_23down-' +
                inp23_count + '" value="0"></td>';
            html +=
                '<td style="width: 25%;"><input type="number" name="price_23tos[]" class="form-control price_23tos" id="price_23tos-' +
                inp23_count + '"  value="0"></td></tr>';
            $("#table2up3up").append(html);

            var inp23_current = inp23_count;
            $("#inp23-" + inp23_count).bind('keyup', function(e) {
                if (e.keyCode == 13) {
                    //console.log("3089.price_23up-" + inp23_current + ".enter");
                    $("#price_23up-" + inp23_current).val('');
                    $("#price_23up-" + inp23_current).focus();

                } else {
                    e.preventDefault();
                    var v = $(this).val();
                    if (v.length > 3) {
                        v = v.substring(0, 3);
                        $(this).val(v);
                    }
                }
                totalcount23();
            });

            $("#price_23up-" + inp23_count).bind('keyup', function(e) {
                if (e.keyCode == 13) {
                    $("#price_23down-" + inp23_current).val('');
                    $("#price_23down-" + inp23_current).focus();
                }
                totalcount23();
            });

            $("#price_23down-" + inp23_count).bind('keyup', function(e) {
                if (e.keyCode == 13) {
                    $("#price_23tos-" + inp23_current).val('');
                    $("#price_23tos-" + inp23_current).focus();
                }
                totalcount23();
            });

            $("#price_23tos-" + inp23_count).bind('keyup', function(e) {
                if (e.keyCode == 13) {
                    var inps = $('input[name="price_23up[]"]').length;
                    if (inps == (inp23_current + 1)) {
                        $("#inp2up3up").focus();
                    } else {
                        $("#price_23up-" + (inp23_current + 1)).val('');
                        $("#price_23up-" + (inp23_current + 1)).focus();
                    }
                }
                totalcount23();
            });

            inp23_count++;
        }

    });

    function totalcount23() {
        // console.log("totalcount23");
        var l = $(".price_23up").length;
        var total = 0;
        for (i = 0; i < l; i++) {
            if ($("#price_23up-" + i).val().length == 0) {
                $("#price_23up-" + i).val('0');
            }

            if ($("#price_23down-" + i).val().length == 0) {
                $("#price_23down-" + i).val('0');
            }

            if ($("#price_23tos-" + i).val().length == 0) {
                $("#price_23tos-" + i).val('0');
            }

            var tup = $("#price_23up-" + i).val();
            var tdown = $("#price_23down-" + i).val();
            var ttos = $("#price_23tos-" + i).val();
            t1 = parseInt(tup) + parseInt(tdown) + parseInt(ttos);
            total = total + t1;
        }
        $("#total23").text(Number(total).toLocaleString('en'));
    }


    $("#copyup").click(function(event) {
        event.preventDefault();
        var v = $("#price_23up-0").val();
        $('.price_23up').val(v);

        // totalcount23();
        var l = $(".price_23up").length;
        var total = 0;
        for (i = 0; i < l; i++) {
            var tup = $("#price_23up-" + i).val();
            var tdown = $("#price_23down-" + i).val();
            var ttos = $("#price_23tos-" + i).val();
            t1 = parseInt(tup) + parseInt(tdown) + parseInt(ttos);
            total = total + t1;
        }
        $("#total23").text(Number(total).toLocaleString('en'));
    });

    $("#copydown").click(function(event) {
        event.preventDefault();
        var v = $("#price_23down-0").val();
        $('.price_23down').val(v);
        // totalcount23();
        var l = $(".price_23up").length;
        var total = 0;
        for (i = 0; i < l; i++) {
            var tup = $("#price_23up-" + i).val();
            var tdown = $("#price_23down-" + i).val();
            var ttos = $("#price_23tos-" + i).val();
            t1 = parseInt(tup) + parseInt(tdown) + parseInt(ttos);
            total = total + t1;
        }
        $("#total23").text(Number(total).toLocaleString('en'));
    });

    $("#copytos").click(function(event) {
        event.preventDefault();
        var v = $("#price_23tos-0").val();
        var l = $(".price_23tos").length;

        //console.log("1720.l->" + l + " ,v=>" + v);
        for (i = 0; i < l; i++) {
            var v1 = $("#inp23-" + i).val();
            if (v1.length == 3) {
                $("#price_23tos-" + i).val(v);
            } else {
                $("#price_23tos-" + i).val('0');
            }
        }

        // totalcount23();
        var l = $(".price_23up").length;
        var total = 0;
        for (i = 0; i < l; i++) {
            var tup = $("#price_23up-" + i).val();
            var tdown = $("#price_23down-" + i).val();
            var ttos = $("#price_23tos-" + i).val();
            t1 = parseInt(tup) + parseInt(tdown) + parseInt(ttos);
            total = total + t1;
        }
        $("#total23").text(Number(total).toLocaleString('en'));
    });

    $("#submit23").click(function() {
        console.log("summit23.click");
        var form = $('#betnumber23');
        var f = form.serialize();
        // console.log("ffffff=>>>" + f);
        //=================ตรวจสอบยอดเงิน

        var max2up = <?php echo $max[0]['2up_max']; ?>;
        var max2down = <?php echo $max[0]['2down_max']; ?>;
        var max3up = <?php echo $max[0]['3up_max']; ?>;
        var max3down = <?php echo $max[0]['3down_max']; ?>;
        var max3tos = <?php echo $max[0]['3tos_max']; ?>;
        var work = true;
        var htmlmsg = "";
        var l = $('input[name="price_23up[]"]').length;
        for (i = 0; i < l; i++) {

            var inp = $("#inp23-" + i).val();
            var u = $("#price_23up-" + i).val();
            var d = $("#price_23down-" + i).val();
            var t = $("#price_23tos-" + i).val();
            if (u.length == 0) {
                u = 0;
            } else {
                u = parseInt(u);
            }
            if (d.length == 0) {
                d = 0;
            } else {
                d = parseInt(d);
            }
            if (t.length == 0) {
                t = 0;
            } else {
                t = parseInt(t);
            }

            // if (inp.length == 2) {
            //     if (parseInt(u) > parseInt(max2up) || parseInt(d) > parseInt(max2down)) {
            //         htmlmsg = "จำนวนเงินที่แทงสูงกว่ายอดแทงสูงสุด";
            //         work = false;
            //     }
            // } else {

            //     if (parseInt(u) > parseInt(max3up) || parseInt(d) > parseInt(max3down) || parseInt(t) >
            //         parseInt(max3tos)) {
            //         htmlmsg = "จำนวนเงินที่แทงสูงกว่ายอดแทงสูงสุด";
            //         work = false;
            //     }
            // }



            if (u == 0 && d == 0 && t == 0) {
                htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
                work = false;
            }

            if (balnets < 0) {
                work = false;
                htmlmsg = 'วงเงินเครดิทพนันหมด! กรุณาตรวจสอบ';
            }

            var xm = $("#total23").text();
            var xm1 = xm.replace(",", "");
            var udt = parseFloat(xm1);
            if (balnets < udt) {
                work = false;
                htmlmsg = 'วงเงินเครดิทพนันไม่พอ! กรุณาตรวจสอบ';
            }

            // console.log("u=>" + u + " ,d=>" + d + " ,t=>" + t);
            // console.log("max3up")

            if (inp.length == 2) {
                if (parseFloat(d) > parseFloat(max2down) || parseFloat(u) > parseFloat(
                        max2up)) {
                    htmlmsg = 'จำนวนเงินที่แทงสูงกว่ายอดแทงสูงสุด';
                    work = false;
                }
            } else {
                if (parseFloat(d) > parseFloat(max3up) ||
                    parseFloat(u) > parseFloat(max3tos)) {
                    htmlmsg = 'จำนวนเงินที่แทงสูงกว่ายอดแทงสูงสุด';
                    work = false;
                }
            }

        }


        if (work == false) {
            Swal.fire({
                html: "<br><h2 class=\"fw-bold text-danger\">" + htmlmsg + "</h2>",
                icon: "error",
                buttonsStyling: false,
                confirmButtonText: "Ok",
                customClass: {
                    confirmButton: "btn btn-danger"
                }
            });
            return;
        } else {
            //=================
            $.ajax({
                url: '<?php echo $url ?>lotto/lotto23preview',
                type: 'post',
                headers: {
                    'X-CSRF-Token': $('[name="_csrfToken"]').val()
                },
                data: f,
                success: function(data) {
                    // console.log("data---->" + data);
                    var dt = data.split('-*-');
                    // console.log('dt-->' + dt);
                    $("#playarea1").hide();
                    $("#playarea2").html(data);
                    $("#playarea2").show();


                }
            });
            return false;
        }
    });

    var n4run = 0;
    $("#number4run").change(function() {
        var v = "";
        $("#number4run option:selected").each(function() {
            v = $(this).val();
        });

        var html = "<tr>";
        html += '<td style="width: 25%;">';
        html += '<input type="hidden" name="bettype" value="1run">';
        html += '<select name="number4run[]" id="number4run-' + n4run +
            '" class="form-select">';
        html += '<option value="0">0</option>';
        html += '<option value="1">1</option>';
        html += '<option value="2">2</option>';
        html += '<option value="3">3</option>';
        html += '<option value="4">4</option>';
        html += '<option value="5">5</option>';
        html += '<option value="6">6</option>';
        html += '<option value="7">7</option>';
        html += '<option value="8">8</option>';
        html += '<option value="9">9</option>';
        html += '</select></td>';
        html +=
            '<td style="width: 25%;"><input type="number" name="inp4runup[]" id="inp4runup-' +
            n4run + '" class="form-control inp4runup" value="0"></td>';
        html +=
            '<td style="width: 25%;"><input type="number" name="inp4rundown[]" id="inp4rundown-' +
            n4run + '" class="form-control  inp4rundown" value="0"></td>';
        html += '</tr>';

        $("#table4run").append(html);
        $("#number4run-" + n4run + " option[value=" + v + "]").attr("selected", "selected");
        $("#number4run").val($("#number4run option:first").val());

        var n4run_current = n4run;
        $("#inp4runup-" + n4run_current).bind("keyup", function(e) {
            if (e.keyCode == 13) {
                $("#inp4rundown-" + n4run_current).val('');
                $("#inp4rundown-" + n4run_current).focus();
            }
        });

        $("#inp4rundown-" + n4run_current).bind("keyup", function(e) {
            if (e.keyCode == 13) {
                var inps = $('input[name="inp4rundown[]"]').length;
                if (inps == (n4run_current + 1)) {
                    $("#number4run").focus();
                } else {
                    $("#inp4rundown-" + (n4run_current + 1)).val('');
                    $("#inp4rundown-" + (n4run_current + 1)).focus();
                }
            }
        });
        $("#inp4runup-" + n4run).val('');
        $("#inp4runup-" + n4run).focus();
        n4run++;




    });

    function totalcountrunup23() {
        var l = $(".inp4runup").length;
        var total = 0;
        for (i = 0; i < l; i++) {
            var tup = $("#inp4runup-" + i).val();
            var tdown = $("#inp4rundown-" + i).val();
            total = total + parseInt(tup) + parseInt(tdown);
        }
        $("#totalrun").text(Number(total).toLocaleString('en'));
    }

    $("#copyrunup").click(function(event) {
        event.preventDefault();
        var v = $("#inp4runup-0").val();
        $(".inp4runup").val(v);
        totalcountrunup23();
    });


    $("#copyrundown").click(function(event) {
        event.preventDefault();
        var v = $("#inp4rundown-0").val();
        $(".inp4rundown").val(v);
        totalcountrunup23();
    });

    $("#betnumberrunclear").click(function() {
        for (i = 0; i < n4run; i++) {
            $("#inp4runup-" + i).remove();
            $("#inp4rundown-" + i).remove();
            $("#inp4rundown-" + i).remove();
        }
        n4run = 0;
        totalcountrunup23();
        $("#table4run").html('');
    });


    $("#betnumberrunsubmit").click(function(event) {
        event.preventDefault();
        var form = $("#betnumberrun");
        var f = form.serializeArray();

        //================================================
        var run1up_max = <?php echo $max[0]['run1up_max']; ?>;
        var run1down_max = <?php echo $max[0]['run1down_max']; ?>;
        var work = true;
        var htmlmsg = "";
        var l = $('input[name="inp4runup[]"]').length;
        for (i = 0; i < l; i++) {
            var u = $("#inp4runup-" + i).val();
            var d = $("#inp4rundown-" + i).val();

            if (u.length == 0) {
                u = 0;
            } else {
                u = parseInt(u);
            }
            if (d.length == 0) {
                d = 0;
            } else {
                d = parseInt(d);
            }

            // if (u.length == 0 || d.length == 0) {
            //     htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
            //     work = false;
            // }

            if (u == '0' && d == '0') {
                htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
                work = false;
            }

            if (balnets < 0) {
                work = false;
                htmlmsg = 'วงเงินเครดิทพนันหมด! กรุณาตรวจสอบ';
            }

            if (parseFloat(d) > parseFloat(run1down_max) || parseFloat(u) > parseFloat(
                    run1up_max)) {
                htmlmsg = "จำนวนเงินที่จะแทงเกินกว่าที่กำหนดไว้";
                work = false;
            }
        }


        if (work == false) {
            Swal.fire({
                html: "<br><h2 class=\"fw-bold text-danger\">" + htmlmsg + "</h2>",
                icon: "error",
                buttonsStyling: false,
                confirmButtonText: "Ok",
                customClass: {
                    confirmButton: "btn btn-danger"
                }
            });
            $("#price_23up-" + i).focus();
            return;
        } else {
            $.ajax({
                url: '<?php echo $url ?>/lotto/lottorunpreview',
                type: 'post',
                headers: {
                    'X-CSRF-Token': $('[name="_csrfToken"]').val()
                },
                data: f,
                success: function(data) {
                    var dt = data.split('-*-');

                    $("#playarea1").hide();
                    $("#playarea2").html(data);
                    $("#playarea2").show();

                }
            });
            return false;
        }
    });

    //===========================================================
    $("#inpwin2number").keyup(function(e) {
        var v = $(this).val();
        if ($.isNumeric(v)) {
            if (v.length == 1) {
                var ns = chkdoublenumber(v);
                // var ns = v;
                if (ns.length == 0) {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 4775"><a herf="#"  class="btn btn2number btn-icon btn-success gx-2" data-value="' +
                        v + '"   id="btn-' + v + '">' + v + "</ฟ></div>";
                    var d = [v, "1", "add"];
                    numb.push(d);
                    $("#shownumberwin").append(btn);
                    $("#btn-" + v).bind("click", function(e) {
                        e.preventDefault();
                        if (d[v, 1] == "1") {
                            $("#btn-" + v).removeClass("btn-success");
                            $("#btn-" + v).addClass("btn-secondary text-muted");
                            d[v, 1] = "0";
                        } else {
                            $("#btn-" + v).removeClass("btn-secondary text-muted");
                            $("#btn-" + v).addClass("btn-success");
                            d[v, 1] = "1";
                        }
                    });
                    $(this).val('');
                } else {
                    $(this).val('');
                }
            }
        }

        if (e.keyCode == 13) {
            $("#price2upwin").val('');
            $("#price2upwin").focus();
        }
        return false;
    });


    $("#inpwin2number").on("paste", function(e) {
        paste = true;
        var content = '';
        var vs = [];
        if (isIE()) {
            content = window.clipboardData.getData('text');
        } else {
            content = e.originalEvent.clipboardData.getData('text/plain');
        }

        //console.log("content->" + content);
        var vs = content.split('');

        if (vs.length > 0) {
            $.each(vs, function(index, value) {
                //console.log("value->" + value + " , keyascii-->" + value.codePointAt(0));
                if (value.codePointAt(0) >= 40 && value.codePointAt(0) <= 57) {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 4825"><a href="#" class="btn btn3number btn-icon btn-success gx-2" data-value="' +
                        value + '"   id="btn-' + value + '">' + value +
                        "</a></div>";
                    var d = [value, "1", "add"];
                    numb.push(d);
                    $("#shownumberwin").append(btn);
                    $("#btn-" + value).bind("click", function(e) {
                        e.preventDefault();
                        if (d[value, 1] == "1") {
                            $("#btn-" + value).removeClass("btn-primary");
                            $("#btn-" + value).addClass(
                                "btn-secondary text-muted");
                            d[value, 1] = "0";
                        } else {
                            $("#btn-" + value).removeClass(
                                "btn-secondary text-muted");
                            $("#btn-" + value).addClass("btn-primary");
                            d[value, 1] = "1";
                        }
                    });
                } else {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 4847"><a href="#" class="btn btn3number btn-icon btn-danger gx-2" data-value="' +
                        value + '"   id="btn-' + value + '">' + value +
                        "</a></div>";
                    $("#shownumberwin").append(btn);
                }

            });
        }
    });


    $("#price2upwin").keyup(function(e) {
        if (e.keyCode == 13) {
            $("#price2downwin").val('');
            $("#price2downwin").focus();
        }
    });

    $("#price2downwin").keyup(function(e) {
        if (e.keyCode == 13) {
            f_insert2upwin();
        }
    });

    function f_insert2upwin() {
        function chkvalue(value) {
            var nn = true;
            for (j = 0; j < w.length; j++) {
                if (value == w[j]) {
                    nn = false;
                    break;
                }
            }
            return nn;
        }


        var u = 0;
        for (nx = 0; nx < numb.length; nx++) {
            if (numb[nx][1] == "1") {
                u++;
            }
        }


        if (u >= 2) {

            var a = [];
            var t = "";
            var w = [];
            var nnx = [];
            var p2u = $("#price2upwin").val();
            var p2d = $("#price2downwin").val();
            if (p2u.toString().length == 0) {
                p2u = 0;
            } else {
                p2u = parseInt(p2u);
            }
            if (p2d.toString().length == 0) {
                p2d = 0;
            } else {
                p2d = parseInt(p2d);
            }
            //=========================================================================
            var max2up = <?php echo $max[0]['2up_max']; ?>;
            var max2down = <?php echo $max[0]['2down_max']; ?>;
            var work = true;
            var htmlmsg = "";


            if (p2u == '0' && p2d == '0') {
                htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
                work = false;
            }

            if (balnets < 0) {
                work = false;
                htmlmsg = 'วงเงินเครดิทพนันหมด! กรุณาตรวจสอบ';
            }

            if (parseFloat(p2d) > parseFloat(max2down) || parseFloat(p2u) > parseFloat(max2up)) {
                htmlmsg = "จำนวนเงินที่จะแทงเกินกว่าที่กำหนดไว้";
                work = false;
            }
            //=========================================================================

            if (work == false) {
                Swal.fire({
                    html: "<br><h2 class=\"fw-bold text-danger\">" + htmlmsg + "</h2>",
                    icon: "error",
                    buttonsStyling: false,
                    confirmButtonText: "Ok",
                    customClass: {
                        confirmButton: "btn btn-danger"
                    }
                });
                $("#price_23up-" + i).focus();
                return;
            } else {
                var win2flip = false;
                var win2ble = false;
                win2flip = $("#win2flip").is(':checked');
                win2ble = $("#win2ble").is(':checked');
                // console.log("win3flip->" + win3flip + " ,win3ble=>" + win3ble);
                for (i = 0; i < numb.length; i++) {
                    if (numb[i][1] == "1") {
                        nnx.push(numb[i][0]);
                    }
                }
                var l = nnx.length;
                if (l == 2) {
                    var t = nnx.join('');
                    var tx = t.split('');
                    if (win2flip || win2ble) {
                        if (win2flip) {
                            x = 0;
                            do {
                                var s = shuffle(t);
                                var h = false;
                                for (b = 0; b < a.length; b++) {
                                    if (a[b] == s) {
                                        h = true;
                                        break;
                                    }
                                }
                                if (h == false) {
                                    a.push(s);
                                }
                                x++;
                            } while (x <= 10);

                            for (x1 = 0; x1 < a.length; x1++) {
                                w.push(a[x1]);
                            }
                        }
                        if (win2ble) {
                            for (h = 0; h < tx.length; h++) {
                                var hh = tx[h] + tx[h];
                                w.push(hh);
                            }
                        }
                    } else {
                        var ns = '';
                        for (i = 0; i < numb.length; i++) {
                            if (numb[i][1] == "1") {
                                ns += numb[i][0];
                            }
                        }
                        w.push(ns);
                    }
                } else {
                    //console.log("3492.===start");
                    var l = nnx.length;
                    for (i = 0; i < l; i++) {
                        var sn1 = nnx[i];
                        for (let i1 = i; i1 < l; i1++) {
                            var sn2 = nnx[i1];
                            for (let i2 = i1 + 1; i2 < l; i2++) {
                                var nw = sn1 + nnx[i2];
                                var bb = chkvalue(nw);
                                if (bb == true) {
                                    w.push(nw);
                                }
                            }
                        }
                    }

                    if (win2flip || win2ble) {
                        if (win2flip) {
                            for (w3 = 0; w3 < w.length; w3++) {
                                x = 0;
                                do {
                                    var s = shuffle(w[w3]);
                                    var h = false;
                                    for (b = 0; b < a.length; b++) {
                                        if (a[b] == s) {
                                            h = true;
                                            break;
                                        }
                                    }
                                    if (h == false) {
                                        a.push(s);
                                    }
                                    x++;
                                } while (x <= 50);

                                for (x1 = 0; x1 < a.length; x1++) {
                                    var bb = chkvalue(a[x1]);
                                    if (bb == true) {
                                        w.push(a[x1]);
                                    }
                                }
                            }
                        }

                        if (win2ble) {
                            var l = nnx.length;
                            for (i = 0; i < l; i++) {
                                var sn = nnx[i];
                                nble = sn + sn;
                                var bb = chkvalue(nble);
                                if (bb == true) {
                                    w.push(nble);
                                }
                            }
                        }
                    }
                }



                w.sort();
                var tobet = w.join(" , ");
                var idb = billid.length;
                var htmlarea = '<div class="row pt-2 pb-2 fs-4" id="billnumberarea-' + idb + '">';
                htmlarea += '<div class="col-4 text-center ">';
                htmlarea += "<label class=\"text-primary\">2 ตัว</label><br>";
                htmlarea += "<label class=\"text-danger\">บน X ล่าง</label><br>";
                htmlarea += "<label class=\"text-primary\">";
                if (p2u.toString().length > 0) {
                    htmlarea += p2u;
                } else {
                    htmlarea += '0';
                }
                htmlarea += " x ";
                if (p2d.toString().length > 0) {
                    htmlarea += p2d;
                } else {
                    htmlarea += '0'
                }
                var total_pricerunup = w.length * parseInt(p2u);
                var total_pricerundown = w.length * parseInt(p2d);

                htmlarea += "</label>";
                htmlarea += "</div>";
                htmlarea += '<div class="col-7 text-start bg-white border border-gray-400">' +
                    tobet +
                    '</div>';
                htmlarea +=
                    '<div class="col-1 align-self-center"><a herf="#"  class="btn btn-icon" id="billnumber-' +
                    idb +
                    '"><i class="bi bi-trash fs-3 text-danger"></i></a></div>';
                htmlarea += '<input type="hidden" name="bettype[]" value="2number">';
                htmlarea += '<input type="hidden" name="price[]" value="' + p2u + 'x' + p2d + '">';
                htmlarea += '<input type="hidden" name="number[]" value="' + w + '">';
                htmlarea += '</div>';
                // $("#showselectwin").append(htmlarea);
                $("#showselect").append(htmlarea);
                //=========================================================

                var tt = [t];
                var e = {
                    "idbill": idb,
                    "type": "2number",
                    "pricerunup": p2u,
                    "pricerundown": p2d,
                    "total_proicerunup": total_pricerunup,
                    "total_pricerundown": total_pricerundown,
                    "number": tt
                };
                billid.push(e);

                $("#shownumberwin").html("");
                numb = [];
                totalnumber = totalnumber + (total_pricerunup + total_pricerundown);
                $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                $("#submitwin").prop("disabled", false);
                $("#billnumber-" + idb).bind("click", function(e) {
                    e.preventDefault();
                    totalnumber = totalnumber - (total_pricerunup + total_pricerundown);
                    $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                    $("#billnumberarea-" + idb).remove();
                });
                $("#price2upwin").val('0');
                $("#price2downwin").val('0');


            }
        }
    }

    var insert2upwin_f = true;
    $("#insert2upwin").focus(function() {
        if (insert2upwin_f) {
            insert2upwin_f = false;
            f_insert2upwin();
        } else {
            insert2upwin_f = true;
        }
    });

    $("#insert2upwin").click(function() {
        f_insert2upwin();
        return false;
    });

    $("#inpwin3number").keyup(function(e) {

        var v = $(this).val();
        if ($.isNumeric(v)) {
            if (v.length == 1) {
                var ns = chkdoublenumber(v);
                // var ns = v;
                if (ns.length == 0) {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 5152"><a herf="#"  class="btn btn2number btn-icon btn-success gx-2" data-value="' +
                        v + '"   id="btn-' + v + '">' + v + "</a></div>";
                    var d = [v, "1", "add"];
                    numb.push(d);
                    $("#shownumberwin").append(btn);
                    $("#btn-" + v).bind("click", function(e) {
                        e.preventDefault();
                        if (d[v, 1] == "1") {
                            $("#btn-" + v).removeClass("btn-success");
                            $("#btn-" + v).addClass("btn-secondary text-muted");
                            d[v, 1] = "0";
                        } else {
                            $("#btn-" + v).removeClass("btn-secondary text-muted");
                            $("#btn-" + v).addClass("btn-success");
                            d[v, 1] = "1";
                        }
                    });
                    $(this).val('');
                } else {
                    $(this).val('');
                }
            }
        }

        if (e.keyCode == 13) {
            $("#price3upwin").val('');
            $("#price3upwin").focus();
        }

        return false;
    });

    $("#inpwin3number").on("paste", function(e) {
        paste = true;
        var content = '';
        var vs = [];
        if (isIE()) {
            content = window.clipboardData.getData('text');
        } else {
            content = e.originalEvent.clipboardData.getData('text/plain');
        }

        //console.log("content->" + content);
        var vs = content.split('');

        if (vs.length > 0) {
            $.each(vs, function(index, value) {
                //console.log("value->" + value + " , keyascii-->" + value.codePointAt(0));
                if (value.codePointAt(0) >= 40 && value.codePointAt(0) <= 57) {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 5202"><a href="#" class="btn btn3number btn-icon btn-success gx-2" data-value="' +
                        value + '"   id="btn-' + value + '">' + value +
                        "</a></div>";
                    var d = [value, "1", "add"];
                    numb.push(d);
                    $("#shownumberwin").append(btn);
                    $("#btn-" + value).bind("click", function(e) {
                        e.preventDefault();
                        if (d[value, 1] == "1") {
                            $("#btn-" + value).removeClass("btn-primary");
                            $("#btn-" + value).addClass(
                                "btn-secondary text-muted");
                            d[value, 1] = "0";
                        } else {
                            $("#btn-" + value).removeClass(
                                "btn-secondary text-muted");
                            $("#btn-" + value).addClass("btn-primary");
                            d[value, 1] = "1";
                        }
                    });
                } else {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 5224"><a href="#" class="btn btn3number btn-icon btn-danger gx-2" data-value="' +
                        value + '"   id="btn-' + value + '">' + value +
                        "</a></div>";
                    $("#shownumberwin").append(btn);
                }

            });
        }
    });

    $("#price3upwin").keyup(function(e) {
        if (e.keyCode == 13) {
            $("#price3toswin").val('');
            $("#price3toswin").focus();
        }
    });

    $("#price3toswin").keyup(function(e) {
        if (e.keyCode == 13) {
            f_insert3upwin();
        }
    });

    function f_insert3upwin() {
        function chkvalue(value) {
            var nn = true;
            for (j = 0; j < w.length; j++) {
                if (value == w[j]) {
                    nn = false;
                    break;
                }
            }
            return nn;
        }

        // console.log("3644.numb=>" + numb);
        var u = 0;
        for (nx = 0; nx < numb.length; nx++) {
            if (numb[nx][1] == "1") {
                u++;
            }
        }

        var p2u = $("#price3upwin").val();
        var p2d = $("#price3toswin").val();
        if (p2u.toString().length == 0) {
            p2u = 0;
        } else {
            p2u = parseInt(p2u);
        }
        if (p2d.toString().length == 0) {
            p2d = 0;
        } else {
            p2d = parseInt(p2d);
        }



        //=========================================================================
        var max3up = <?php echo $max[0]['3up_max']; ?>;
        var max3tos = <?php echo $max[0]['3tos_max']; ?>;
        var work = true;
        var htmlmsg = "";

        if (u < 3) {
            htmlmsg = "ตัวเลขต้องไม่น้อยกว่า 3 ตัว";
            work = false;
        }

        if (p2u.toString().length == 0 || p2d.toString().length == 0) {
            htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
            work = false;
        }


        if (p2u == '0' && p2d == '0') {
            htmlmsg = "กรุณาป้อนจำนวนเงินที่จะแทง";
            work = false;
        }

        if (balnets < 0) {
            work = false;
            htmlmsg = 'วงเงินเครดิทพนันหมด! กรุณาตรวจสอบ';
        }

        if (parseFloat(p2u) > parseFloat(max3up) || parseFloat(p2d) > parseFloat(max3tos)) {
            htmlmsg = "จำนวนเงินที่จะแทงเกินกว่าที่กำหนดไว้";
            work = false;
        }
        //=========================================================================

        if (work == false) {
            Swal.fire({
                html: "<br><h2 class=\"fw-bold text-danger\">" + htmlmsg + "</h2>",
                icon: "error",
                buttonsStyling: false,
                confirmButtonText: "Ok",
                customClass: {
                    confirmButton: "btn btn-danger"
                }
            });

        } else {
            var a = [];
            var nnx = [];
            var t = "";
            var w = [];


            var win3flip = false;
            var win3ble = false;
            win3flip = $("#win3flip").is(':checked');
            win3ble = $("#win3ble").is(':checked');
            // console.log("win3flip->" + win3flip + " ,win3ble=>" + win3ble);
            for (i = 0; i < numb.length; i++) {
                if (numb[i][1] == "1") {
                    nnx.push(numb[i][0]);
                }
            }
            var l = nnx.length;
            if (l == 3) {
                var t = nnx.join('');
                var tx = t.split('');
                if (win3flip || win3ble) {
                    if (win3flip) {
                        x = 0;
                        do {
                            var s = shuffle(t);
                            var h = false;
                            for (b = 0; b < a.length; b++) {
                                if (a[b] == s) {
                                    h = true;
                                    break;
                                }
                            }
                            if (h == false) {
                                a.push(s);
                            }
                            x++;
                        } while (x <= 35);

                        for (x1 = 0; x1 < a.length; x1++) {
                            w.push(a[x1]);
                        }
                    }
                    if (win3ble) {
                        for (h = 0; h < tx.length; h++) {
                            var hh = tx[h] + tx[h] + tx[h];
                            w.push(hh);
                        }
                    }
                } else {
                    var ns = '';
                    for (i = 0; i < numb.length; i++) {
                        if (numb[i][1] == "1") {
                            ns += numb[i][0];
                        }
                    }
                    w.push(ns);
                }
            } else {
                //console.log("2439.===start");
                var l = nnx.length;
                for (i = 0; i < l; i++) {
                    var sn1 = nnx[i];
                    for (let i1 = i + 1; i1 < l; i1++) {
                        var sn2 = nnx[i1];
                        for (let i2 = i1 + 1; i2 < l; i2++) {
                            var nw = sn1 + sn2 + nnx[i2];
                            var bb = chkvalue(nw);
                            if (bb == true) {
                                w.push(nw);
                            }
                        }
                    }
                }

                if (win3flip || win3ble) {
                    if (win3flip) {
                        for (w3 = 0; w3 < w.length; w3++) {
                            x = 0;
                            do {
                                var s = shuffle(w[w3]);
                                var h = false;
                                for (b = 0; b < a.length; b++) {
                                    if (a[b] == s) {
                                        h = true;
                                        break;
                                    }
                                }
                                if (h == false) {
                                    a.push(s);
                                }
                                x++;
                            } while (x <= 35);

                            for (x1 = 0; x1 < a.length; x1++) {
                                var bb = chkvalue(a[x1]);
                                if (bb == true) {
                                    w.push(a[x1]);
                                }
                            }
                        }
                    }

                    if (win3ble) {
                        var l = nnx.length;
                        for (i = 0; i < l; i++) {
                            var sn = nnx[i];
                            nble = sn + sn + sn;
                            var bb = chkvalue(nble);
                            if (bb == true) {
                                w.push(nble);
                            }
                        }
                    }
                }
            }


            w.sort();
            var tobet = w.join(" , ");
            var idb = billid.length;
            var htmlarea = '<div class="row pt-2 pb-2 fs-4" id="billnumberarea-' + idb + '">';
            htmlarea += '<div class="col-4 text-center ">';
            htmlarea += "<label class=\"text-primary\">3 ตัว</label><br>";
            htmlarea += "<label class=\"text-danger\">บน X โต้ด</label><br>";
            htmlarea += "<label class=\"text-primary\">";
            if (p2u.toString().length > 0) {
                htmlarea += p2u.toString();
            } else {
                htmlarea += '0';
            }
            htmlarea += " x ";
            if (p2d.toString().length > 0) {
                htmlarea += p2d.toString();
            } else {
                htmlarea += '0'
            }
            var total_pricerunup = w.length * parseInt(p2u);
            var total_pricerundown = w.length * parseInt(p2d);

            htmlarea += "</label>";
            htmlarea += "</div>";
            htmlarea += '<div class="col-7 text-start bg-white border border-gray-400">' + tobet +
                '</div>';
            htmlarea +=
                '<div class="col-1 align-self-center"><a herf="#"  class="btn btn-icon" id="billnumber-' +
                idb +
                '"><i class="bi bi-trash fs-3 text-danger"></i></a></div>';
            htmlarea += '<input type="hidden" name="bettype[]" value="3upnumber">';
            htmlarea += '<input type="hidden" name="price[]" value="' + p2u + 'x' + p2d + '">';
            htmlarea += '<input type="hidden" name="number[]" value="' + w + '">';
            htmlarea += '</div>';
            $("#showselect").append(htmlarea);
            //=========================================================

            var tt = [t];
            var e = {
                "idbill": idb,
                "type": "3number",
                "pricerunup": p2u,
                "pricerundown": p2d,
                "total_proicerunup": total_pricerunup,
                "total_pricerundown": total_pricerundown,
                "number": tt
            };
            billid.push(e);

            $("#shownumberwin").html("");
            numb = [];
            totalnumber = totalnumber + (total_pricerunup + total_pricerundown);
            $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
            $("#submitwin").prop("disabled", false);
            $("#billnumber-" + idb).bind("click", function(e) {
                e.preventDefault();
                totalnumber = totalnumber - (total_pricerunup + total_pricerundown);
                $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                $("#billnumberarea-" + idb).remove();
            });
            $("#price3upwin").val('0');
            $("#price3toswin").val('0');



        }
    }


    $("#insert3upwin").focus(function() {
        f_insert3upwin();
    });

    $("#insert3upwin").click(function() {
        f_insert3upwin();
        return false;
    });

    $("#inpwin3numbertail").keyup(function(e) {
        var v = $(this).val();
        if ($.isNumeric(v)) {
            if (v.length == 1) {
                var btn =
                    '<div class="col-1 pt-1 pb-1 gx-2 5527"><a herf="#"  class="btn btn2number btn-icon btn-success gx-2" data-value="' +
                    v + '"   id="btn-' + v + '">' + v + "</a></div>";
                var d = [v, "1", "add"];
                numb.push(d);
                $("#shownumberwin").append(btn);
                $("#btn-" + v).bind("click", function(e) {
                    e.preventDefault();
                    if (d[v, 1] == "1") {
                        $("#btn-" + v).removeClass("btn-success");
                        $("#btn-" + v).addClass("btn-secondary text-muted");
                        d[v, 1] = "0";
                    } else {
                        $("#btn-" + v).removeClass("btn-secondary text-muted");
                        $("#btn-" + v).addClass("btn-success");
                        d[v, 1] = "1";
                    }
                });
                $(this).val('');
                // } else {
                //     $(this).val('');
                // }
            }
        }

        if (e.keyCode == 13) {
            $("#price3uptail").val('');
            $("#price3uptail").focus();
        }
        return false;
    });


    $("#inpwin3numbertail").on("paste", function(e) {
        paste = true;
        var content = '';
        var vs = [];
        if (isIE()) {
            content = window.clipboardData.getData('text');
        } else {
            content = e.originalEvent.clipboardData.getData('text/plain');
        }

        //console.log("content->" + content);
        var vs = content.split('');

        if (vs.length > 0) {
            $.each(vs, function(index, value) {
                //console.log("value->" + value + " , keyascii-->" + value.codePointAt(0));
                if (value.codePointAt(0) >= 40 && value.codePointAt(0) <= 57) {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 5577"><a href="#" class="btn btn3number btn-icon btn-success gx-2" data-value="' +
                        value + '"   id="btn-' + value + '">' + value +
                        "</a></div>";
                    var d = [value, "1", "add"];
                    numb.push(d);
                    $("#shownumberwin").append(btn);
                    $("#btn-" + value).bind("click", function(e) {
                        e.preventDefault();
                        if (d[value, 1] == "1") {
                            $("#btn-" + value).removeClass("btn-primary");
                            $("#btn-" + value).addClass(
                                "btn-secondary text-muted");
                            d[value, 1] = "0";
                        } else {
                            $("#btn-" + value).removeClass(
                                "btn-secondary text-muted");
                            $("#btn-" + value).addClass("btn-primary");
                            d[value, 1] = "1";
                        }
                    });
                } else {
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 5599"><a href="#" class="btn btn3number btn-icon btn-danger gx-2" data-value="' +
                        value + '"   id="btn-' + value + '">' + value +
                        "</a></div>";
                    $("#shownumberwin").append(btn);
                }

            });
        }
    });

    $("#price3uptail").keyup(function(e) {
        if (e.keyCode == 13) {
            $("#price3tostail").val('');
            $("#price3tostail").focus();
        }
    });

    $("#price3tostail").keyup(function(e) {
        if (e.keyCode == 13) {
            f_insert3windtail();
        }
    });


    function f_insert3windtail() {
        function chkvalue(value) {
            var nn = true;
            for (j = 0; j < w.length; j++) {
                if (value == w[j]) {
                    nn = false;
                    break;
                }
            }
            return nn;
        }

        var u = 0;
        for (nx = 0; nx < numb.length; nx++) {
            if (numb[nx][1] == "1") {
                u++;
            }
        }
        var p2u = $("#price3uptail").val();
        var p2d = $("#price3tostail").val();
        if (p2u.toString().length == 0) {
            p2u = 0;
        } else {
            p2u = parseInt(p2u);
        }
        if (p2d.toString().length == 0) {
            p2d = 0;
        } else {
            p2d = parseInt(p2d);
        }
        //=========================================================================
        var max3up = <?php echo $max[0]['3up_max']; ?>;
        var max3tos = <?php echo $max[0]['3tos_max']; ?>;
        var work = true;
        var htmlmsg = "";

        if (u < 3) {
            htmlmsg = "ตัวเลขต้องไม่น้อยกว่า 3 ตัว";
            work = false;
        }


        if (balnets < 0) {
            work = false;
            htmlmsg = 'วงเงินเครดิทพนันหมด! กรุณาตรวจสอบ';
        }

        if (parseFloat(p2u) > parseFloat(max3up) || parseFloat(p2d) > parseFloat(max3tos)) {
            htmlmsg = "จำนวนเงินที่จะแทงเกินกว่าที่กำหนดไว้";
            work = false;
        }
        //=========================================================================

        if (work == false) {
            Swal.fire({
                html: "<br><h2 class=\"fw-bold text-danger\">" + htmlmsg + "</h2>",
                icon: "error",
                buttonsStyling: false,
                confirmButtonText: "Ok",
                customClass: {
                    confirmButton: "btn btn-danger"
                }
            });

        } else {
            var a = [];
            var nnx = [];
            var t = "";
            var w = [];

            var tailflip = false;
            var tailble = false;
            var tailnotblefont = false;
            var tailnotstretch = false;
            var tailnotbleend = false;
            tailflip = $("#tailflip").is(':checked');
            tailble = $("#tailble").is(':checked');
            tailnotblefont = $("#tailnotblefont").is(':checked');
            tailnotstretch = $("#tailnotstretch").is(':checked');
            tailnotbleend = $("#tailnotbleend").is(':checked');

            for (i = 0; i < numb.length; i++) {
                if (numb[i][1] == "1") {
                    nnx.push(numb[i][0]);
                }
            }

            //console.log("nnx=>" + nnx);
            for (i = 0; i < nnx.length - 1; i++) {
                var tt = nnx[i].toString();
                for (i1 = (i + 1); i1 < nnx.length; i1++) {

                    if (tailnotblefont == false) {
                        var mn = tt + tt + nnx[i1].toString();
                        if (chkvalue(mn)) {
                            w.push(mn);
                        }
                    }

                    if (tailnotstretch == false) {
                        var mn = tt + nnx[i1].toString() + tt;
                        if (chkvalue(mn)) {
                            w.push(mn);
                        }
                    }

                    if (tailnotbleend == false) {
                        var mn = nnx[i1].toString() + tt + tt;
                        if (chkvalue(mn)) {
                            w.push(mn);
                        }
                    }

                }
            }

            if (tailble == true) {
                for (i = 0; i < nnx.length; i++) {
                    var tt = nnx[i];
                    var mn = tt + tt + tt;
                    if (chkvalue(mn)) {
                        w.push(mn);
                    }
                }
            }

            if (tailflip == true) {
                for (i = 0; i < nnx.length; i++) {
                    var tt = nnx[i].toString();
                    for (i1 = 0; i1 < nnx.length; i1++) {
                        var m = nnx[i1];
                        if (m != tt) {
                            if (tailnotblefont == false) {
                                var mn = tt + tt + m.toString();
                                if (chkvalue(mn)) {
                                    w.push(mn);
                                }
                            }
                            if (tailnotstretch == false) {
                                var mn = tt + m.toString() + tt;
                                if (chkvalue(mn)) {
                                    w.push(mn);
                                }
                            }
                            if (tailnotbleend == false) {
                                var mn = m.toString() + tt + tt;
                                if (chkvalue(mn)) {
                                    w.push(mn);
                                }
                            }
                        }
                    }
                }
            }
            w.sort();
            if (w.length > 0) {
                var tobet = w.join(" , ");
                var idb = billid.length;
                var htmlarea = '<div class="row pt-2 pb-2 fs-4" id="billnumberarea-' + idb + '">';
                htmlarea += '<div class="col-4 text-center ">';
                htmlarea += "<label class=\"text-primary\">3 ตัว</label><br>";
                htmlarea += "<label class=\"text-danger\">บน X โต้ด</label><br>";
                htmlarea += "<label class=\"text-primary\">";
                if (p2u.toString().length > 0) {
                    htmlarea += p2u;
                } else {
                    htmlarea += '0';
                }
                htmlarea += " x ";
                if (p2d.toString().length > 0) {
                    htmlarea += p2d;
                } else {
                    htmlarea += '0'
                }
                var total_pricerunup = w.length * parseInt(p2u);
                var total_pricerundown = w.length * parseInt(p2d);

                htmlarea += "</label>";
                htmlarea += "</div>";
                htmlarea += '<div class="col-7 text-start bg-white border border-gray-400">' +
                    tobet +
                    '</div>';
                htmlarea +=
                    '<div class="col-1 align-self-center"><a herf="#"  class="btn btn-icon" id="billnumber-' +
                    idb + '"><i class="bi bi-trash fs-3 text-danger"></i></a></div>';
                htmlarea += '<input type="hidden" name="bettype[]" value="3upnumber">';
                htmlarea += '<input type="hidden" name="price[]" value="' + p2u + 'x' + p2d + '">';
                htmlarea += '<input type="hidden" name="number[]" value="' + w + '">';
                htmlarea += '</div>';
                $("#showselect").append(htmlarea);
                //=========================================================

                var tt = [t];
                var e = {
                    "idbill": idb,
                    "type": "3number",
                    "pricerunup": p2u,
                    "pricerundown": p2d,
                    "total_proicerunup": total_pricerunup,
                    "total_pricerundown": total_pricerundown,
                    "number": tt
                };
                billid.push(e);

                $("#shownumberwin").html("");
                numb = [];
                totalnumber = totalnumber + (total_pricerunup + total_pricerundown);
                $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                $("#submitwin").prop("disabled", false);
                $("#billnumber-" + idb).bind("click", function(e) {
                    e.preventDefault();
                    totalnumber = totalnumber - (total_pricerunup + total_pricerundown);
                    $("#totalnumber").html(Number(totalnumber).toLocaleString('en'));
                    $("#billnumberarea-" + idb).remove();
                });
                $("#price3upwin").val('0');
                $("#price3toswin").val('0');
            }
        }
    }

    $("#insert3wintail").focus(function() {
        f_insert3windtail();
    });

    $("#insert3wintail").click(function() {
        f_insert3windtail();
        return false;
    });


    $("#clearwin").click(function() {
        $("#price3uptail").val('0');
        $("#price3tostail").val('0');
        $("#price3upwin").val('0');
        $("#price3toswin").val('0');
        $("#price2downwin").val('0');

        $("#shownumberwin").html('');
    });

    // $("#betnumberwin").submit(function() {
    $("#submitwin").click(function() {

        var t = $("#totalwin").text();
        var n = t.replace(",", "");
        var totalnumber = parseFloat(n);
        //console.log("totalnumber-->" + totalnumber + " , balnets-->" + balnets);
        if (balnets < totalnumber) {
            work = false;
            htmlmsg = 'วงเงินเครดิทพนันไม่พอ!<br>กรุณาตรวจสอบ';

            Swal.fire({
                html: "<br><h2 class=\"fw-bold text-danger\">" + htmlmsg + "</h2>",
                icon: "error",
                buttonsStyling: false,
                confirmButtonText: "Ok",
                customClass: {
                    confirmButton: "btn btn-danger"
                }
            });
            return;

        } else {



            var form = $("#betnumberwin");
            var f = form.serialize();
            $.ajax({
                url: '<?php echo $url ?>/lotto/lottopreview',
                type: 'post',
                data: f,
                success: function(data) {
                    var dt = data.split('-*-');

                    $("#playarea1").hide();
                    $("#playarea2").html(data);
                    $("#playarea2").show();
                }
            });
        }
        return false;

    });

    //=============================================================
    $(".showbetdetail").click(function() {
        var v = $(this).attr('id');
        var id = v.split("-");
        var actionUrl = "<?php echo $url; ?>lotto/getbill?id=" + id[1];
        $.ajax({
            type: "get",
            url: actionUrl,
            success: function(data) {
                $("#btnprintbill").val(id[1]);
                $("#showarea").html(data);
                $("#showModal").modal('show');
            }
        });

        return false;
    });


    $("#btnprintbill").click(function() {
        var v = $(this).val();
        $("#showModal").modal('hide');
        var actionUrl = "<?php echo $url; ?>lotto/printbill?id=" + v;
        event.preventDefault();
        window.open(actionUrl, "PopupWindow", "width=" + screen.width + ",height=" + screen
            .height +
            ",scrollbars=yes,resizable=yes");
        return false;
    });


    $("#btnsettle").click(function() {
        $("#btnConfirmSettle").prop("disabled", false);
        for (i = 0; i < 10; i++) {
            $("#btn-" + i).prop("checked", false);
            $("#btn1-" + i).prop("checked", false);
        }
        $("#SettleArea").html("");
        $("#settleNumber").modal('show');
    });

    var Settel = [];
    $("#btnCreateSettle").click(function() {
        console.log("btnCreateSettle");
        var tens = [];
        var units = [];
        Settel = [];
        for (i = 0; i < 10; i++) {
            if ($("#btn-" + i).is(":checked")) {
                tens.push(i);
            }
            if ($("#btn1-" + i).is(":checked")) {
                units.push(i);
            }
        }


        for (i = 0; i < tens.length; i++) {
            for (j = 0; j < units.length; j++) {
                Settel.push(tens[i].toString() + units[j].toString());
            }
        }

        var Ns = Settel.join(" , ");
        $("#SettleArea").html(Ns);

    });

    $("#btnUseSettle").click(function() {
        var id = 0;
        if (Settel.length > 0) {
            $.each(Settel, function(index, value) {
                if (value.length == 2) {
                    id = numb.length;
                    var btn =
                        '<div class="col-1 pt-1 pb-1 gx-2 1887 "><a href="#" class="btn btn2number btn-icon btn-success gx-2" data-value="' +
                        value + '"   id="btn-' + id + '">' + value +
                        "</a></div>";
                    var d = [id, "1", "add", value];
                    numb.push(d);
                    $("#shownumberarea").append(btn);
                    $("#btn-" + id).bind("click", function(e) {
                        e.preventDefault();
                        var n = $(this).attr('id');
                        var n1 = n.split('-');
                        var id = n1[1];
                        if (d[id, 1] == "1") {
                            $("#btn-" + id).removeClass("btn-success");
                            $("#btn-" + id).addClass(
                                "btn-secondary text-muted");
                            d[id, 1] = "0";
                        } else {
                            $("#btn-" + id).removeClass(
                                "btn-secondary text-muted");
                            $("#btn-" + id).addClass("btn-success");
                            d[id, 1] = "1";
                        }
                    });
                } else {
                    var btn1 =
                        '<div class="col-1 pt-1 pb-1 gx-2 1912"><a href="#" class="btn btn2number btn-icon btn-danger gx-2" data-value="' +
                        value + '"   id="btn-' + id + '">' + value +
                        "</a></div>";
                    $("#shownumberarea").append(btn1);
                }
            });
        }


        $("#settleNumber").modal('hide');
    });

});
</script>
<?php
} else {
?>
<div class="card card-dashed card-bordered bg-light-danger">
    <div class="card-header bg-danger">
        <div class="card-title fs-2 text-center text-white ">ERROR!!</div>
    </div>
    <div class="card-body fs-3 text-danger text-center">
        เนื่องจากระบบตรวจพบความผิดพลาดในการตั้งค่าระบบ อาจจะส่งผลต่อยอดแทงของท่าน
        <br><strong>กรุณาติดต่อและแจ้งสายบนของท่าน เพื่อดำเนินการตรวจสอบการตั้งค่าระบบอีกครั้ง</strong>

    </div>
    <div>

        <?php
            $pckeep = $this->GetMember->getlinefightexp($upline, $idlottotype);
            // echo '<pre>';
            // var_dump($pckeep);
            // echo '</pre>';
            foreach ($pckeep as $pk) {
                $idm = $this->GetMember->getmembcodebyid($pk['idmember']);
                echo '<br>' . $pk['idmember'] . '.memb_code-> ' . $idm . ' , keep->' . $pk['keep'];
            }

            ?>
    </div>

</div>
<?php
}
?>

<!-- Modal -->
<div class="modal fade" id="settleNumber" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1"
    aria-labelledby="staticBackdropLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h1 class="modal-title fs-5" id="staticBackdropLabel">สร้างเลขปักหลัก</h1>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                <div class="row">
                    <div class="col-12 fs-3">หลักสิบ</div>
                    <div class="col-12">
                        <div class="btn-group" role="group" aria-label="Basic checkbox toggle button group">
                            <input type="checkbox" class="btn-check " id="btn-0" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn-0">0</label>
                            <input type="checkbox" class="btn-check" id="btn-1" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn-1">1</label>
                            <input type="checkbox" class="btn-check" id="btn-2" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn-2">2</label>
                            <input type="checkbox" class="btn-check" id="btn-3" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn-3">3</label>
                            <input type="checkbox" class="btn-check" id="btn-4" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn-4">4</label>
                            <input type="checkbox" class="btn-check" id="btn-5" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn-5">5</label>
                            <input type="checkbox" class="btn-check" id="btn-6" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn-6">6</label>
                            <input type="checkbox" class="btn-check" id="btn-7" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn-7">7</label>
                            <input type="checkbox" class="btn-check" id="btn-8" autocomplete="off">
                            <label class="btn btn-outline-primary border " for="btn-8">8</label>
                            <input type="checkbox" class="btn-check" id="btn-9" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn-9">9</label>
                        </div>
                    </div>
                    <div class="col-12 fs-3">หลักหน่วย</div>
                    <div class="col-12">
                        <div class="btn-group" role="group" aria-label="Basic checkbox toggle button group">
                            <input type="checkbox" class="btn-check  " id="btn1-0" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn1-0">0</label>
                            <input type="checkbox" class="btn-check " id="btn1-1" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn1-1">1</label>
                            <input type="checkbox" class="btn-check " id="btn1-2" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn1-2">2</label>
                            <input type="checkbox" class="btn-check " id="btn1-3" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn1-3">3</label>
                            <input type="checkbox" class="btn-check " id="btn1-4" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn1-4">4</label>
                            <input type="checkbox" class="btn-check " id="btn1-5" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn1-5">5</label>
                            <input type="checkbox" class="btn-check  " id="btn1-6" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn1-6">6</label>
                            <input type="checkbox" class="btn-check " id="btn1-7" autocomplete="off">
                            <label class="btn btn-outline-primary border" for="btn1-7">7</label>
                            <input type="checkbox" class="btn-check  border" id="btn1-8" autocomplete="off">
                            <label class="btn btn-outline-primary  border" for="btn1-8">8</label>
                            <input type="checkbox" class="btn-check" id="btn1-9" autocomplete="off">
                            <label class="btn btn-outline-primary  border" for="btn1-9">9</label>
                        </div>
                    </div>
                    <div class="col-12 fs-3 pt-2">
                        <button class="btn btn-primary" id="btnCreateSettle">สร้างเลขปักหลัก</button>
                    </div>
                    <div class="col-12 pt-2 fs-3" id="SettleArea">

                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">ยกเลิก</button>
                <button type="button" id="btnUseSettle" class="btn btn-primary">ใช้เลขปักหลัก</button>
            </div>
        </div>
    </div>
</div>