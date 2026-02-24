const express = require('express');
const router = express.Router();
const tokenService = require('../jwt');
const databaes = require('../db');

//ID로 사용자 찾는 함수 -> 로그인 기능 수행
async function getById(_id) {
  try {
    const { rows } = await database.query(`select * from users where id='${_id}'`);
    return rows[0];
  } catch (error) {
    return null;
  }
}

//사용자를 생성하는 함수 -> 회원가입 기능 수행
async function create({ id, password, name}) {
  try {
    await database.query(`
		insert into users (id, password, name) 
		values ('${id}', '${password}', '${name}')
	`);
    return true;
  } catch (error) {
    return null;
  }
}

//회원가입
router.post('/register', async (req, res) => {
    const { id, password, name } = req.body;
    if(!id || !password || !name) {
        res.status(400).send({message: 'id, password, name은 필수입력 사항입니다.'});
        return;
    }

    /*
    const user = users.find((user) => user.id === id);
    if(user) {
        res.status(400).send({message: '이미 존재하는 아이디입니다.'});
        return;
    }
    */
    const user = await getById(id);
    if(user) {
        res.status(400).send({message: '이미 존재하는 아이디입니다.'});
        return;
    }

    /*
    users.push(req.body);
    res.send({message: '사용자를 등록했습니다.'});
    */
    const result = await create(req.body);
    if (result) {
        res.send({message: '사용자를 등록했습니다.'});
    } else {
        res.send({message: '사용자 등록에 실패했습니다.'});
    }
});

//로그인
router.post('/login', async (req, res) => {
    const { id, password } = req.body;

    if( !id || !password) {
        res.status(400).send({message: 'id, passwrod는 필수입력 사항입니다.'});
        return;
    }

    /*
    const user = users.find((user) => user.id === id);
    if( !user ) {
        res.status(400).send({message: '존재하지 않는 사용자입니다.'});
        return;
    }
    */
    // 입력받은 id의 사용자를 찾는다.
    const user = await getById(id);
    if (!user) {
        res.status(400).send({ message: '존재하지 않는 사용자입니다.' });
        return;
    }

    // 입력받은 password와 찾은 사용자의 password가 일치하는지 체크한다.
    if (user.password !== password) {
        res.status(400).send({ message: '비밀번호가 일치하지 않습니다.' });
        return;
  }
    //토큰 발급
    res.status(200).send({token: tokenService.getToken(id)});
});

module.exports = router;