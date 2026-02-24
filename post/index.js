const express = require('express');
const router = express.Router();

//CRUD 구현

// id로 글 조회
async function getById(_id) {
  try {
    const { rows } = await database.query(`
        select _posts.id, name, title, content, created_on 
        from _posts
          inner join _users 
          on _posts.user_id = _users.id
        where _posts.id = '${_id}'
    `);
    return rows[0];
  } catch (error) {
    return null;
  }
}

// 글 생성
async function create({ user_id, title, content }) {
  try {
    await database.query(`
		insert into _posts (id, user_id, title, content, created_on) 
		values ('${uuid.v1()}', '${user_id}', '${title}', '${content}', 
				'${new Date().toISOString()}')`);
    return true;
  } catch (error) {
    return null;
  }
}

// 글 수정
async function update({ user_id, id, title, content }) {
  const post = await getById(id);
  if (!post) {
    return null;
  }
  try {
    await database.query(`
		update _posts 
		set title='${title}', content='${content}' 
		where id='${id}'`);
    return true;
  } catch (error) {
    return null;
  }
}

// 글 삭제
async function remove({ user_id, _id }) {
  const post = await getById(_id);
  if (!post) {
    return null;
  }
  try {
    await database.query(`delete from _posts where id='${_id}'`);
    return true;
  } catch (error) {
    return null;
  }
}

//글 전체 조회
router.get('/', async (req,res) => {
    //글 전체 반환
    //res.send(posts.data);
    try { 
        const { rows } = await database.query(`
        select _posts.id, name, title, created_on 
        from _posts inner join _users on _posts.user_id = _users.id`
    ); 
    res.send(rows);
    } catch (error) {
        res.status(400).send({ message: '글 조회중 오류가 발생했습니다.' });
    } 
});

//글 단일 조회
router.get('/:id', async (req, res) => {
    //글이 존재하는지 체크
    const post = posts.data.find((post) => post.id === parseInt(req.params.id));
    if(!post) {
        res.status(400).send({message: '존재하지 않는 글입니다.'});
        return;
    }
    //글이 존재하면 응답 객체에 넣어서 보내기
    res.send(post);
});

//글 등록
router.post('/', tokenVerify, async (req, res) => {
    //title, content 있는지 체크
    const { title, content } = req.body;
    if(!title || !content) {
        res.status(400).send({message: 'title, content는 필수 입력 사항입니다.'});
        return;
    }
    //글추가
    /*
    posts.data.push({
        ...req.body,
        id: posts.id,
    });
    posts.id++;
    */
   const result = await create({ title, content });
    if (!result) {
        res.status(400).send({ message: '글 등록에 실패했습니다.' });
        return;
    }

    res.send({message: '글을 등록했습니다.'});
});

//글 수정
router.put('/:id',tokenVerify, async (req, res) => {
    const { title, content } = req.body;
    //id title content 있는지 체크
    if (!req.params.id || !title || !content) {
        res.status(400).send({message: 'id, title, content는 필수 입력 사항입니다.'});
        return;
    }
    //글이 존재하는지 체크
    const post = posts.data.find((post) => post.id === parseInt(req.params.id));
    if(!post) {
        res.status(400).send({message: '존재하지 않는 글입니다.'});
        return;
    }
    //글 수정
    /*
    post.title = title;
    post.content = content;
    res.send({message: '글을 수정했습니다.'});
    */
    const result = await update({ id: req.params.id, user_id: req.user_id, title, content });
    if (!result) {
        res.status(400).send({ message: '글 수정에 실패했습니다.' });
        return;
    }
    res.send({ message: '글을 수정했습니다.' });
});

//글 삭제
router.delete('/:id',tokenVerify, async (req, res) => {
    //id 있는지 체크
     if (!req.params.id) {
         res.status(400).send({ message: 'id는 필수 입력 사항입니다.' });
        return;
    }
    //글이 존재하는지 체크
    const post = posts.data.find((post) => post.id === parseInt(req.params.id));
    // TODO 글이 존재하는지 체크
    if (!post) {
        res.status(400).send({ message: '존재하지 않는 글입니다.' });
        return;
    }
    //글 삭제
    /*
    posts.data = posts.data.filter((_post) => _post.id !== post.id);
    res.send({ message: '글을 삭제했습니다.' });
    */
    const result = await remove({ id: req.params.id, user_id: req.user_id });
    if (!result) {
        res.status(400).send({ message: '글 삭제에 실패했습니다.' });
        return;
    }
});

module.exports = router;