exports.o = (p, f, a) => p.evaluate(`(${f})(${JSON.stringify(a ?? null)})`);
exports.vao = p => p.evaluate(async () => { await vaoDao(); document.getElementById('bia').hidden = true; document.body.classList.add('choi'); });
// máy quay tự do: đặt sau capNhat
exports.nhin = (p, tu, toi, fov = 50) => p.evaluate(([a, b, f]) => { cam.position.set(...a); cam.fov = f; cam.updateProjectionMatrix(); cam.lookAt(...b); chonDat(cam.position); chonCay(cam.position); troiDom.position.copy(cam.position); ve(); }, [tu, toi, fov]);
